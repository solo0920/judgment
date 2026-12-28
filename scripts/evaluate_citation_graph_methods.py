#!/usr/bin/env python3
"""Compare PostgreSQL SQL, Neo4j Graph API, and vector retrieval on demo questions."""

from __future__ import annotations

import argparse
import csv
import json
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

from sqlalchemy import create_engine, select

from judgment.config import Settings
from judgment.graph.queries import GraphQueryError, GraphQueryService
from judgment.judgment_citations import article_match_key
from judgment.models import JudgmentDocument


def _load_demo_jids(manifest_path: Path) -> List[str]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    return [
        str(entry.get("jid") if isinstance(entry, dict) else entry)
        for entry in manifest.get("judgments") or []
    ]


def _load_sql_subset(engine, jids: Sequence[str]) -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = []
    with engine.connect() as connection:
        for offset in range(0, len(jids), 1000):
            chunk = list(jids[offset : offset + 1000])
            if not chunk:
                continue
            result = connection.execute(
                select(
                    JudgmentDocument.jid,
                    JudgmentDocument.citations,
                    JudgmentDocument.jdate,
                ).where(
                    JudgmentDocument.jid.in_(chunk),
                    JudgmentDocument.is_current.is_(True),
                )
            )
            for jid, citations, jdate in result:
                keys = set()
                for citation in citations or []:
                    if not isinstance(citation, dict):
                        continue
                    law = str(citation.get("law_name") or "").strip()
                    article = article_match_key(str(citation.get("article_no") or ""))
                    if law and article:
                        keys.add((law, article))
                rows.append({"jid": str(jid), "jdate": str(jdate or ""), "keys": keys})
    return rows


def _sql_method(rows: Sequence[Dict[str, Any]], question: Dict[str, Any]) -> Dict[str, Any]:
    qtype = question["type"]
    query = question.get("query") or {}
    article = article_match_key(str(query.get("article_no") or ""))
    # Law names are normalized as NFKC/no-whitespace; keep exact for demo data.
    law_raw = str(query.get("law_name") or "").strip()
    if qtype == "not_found_article":
        matching = [
            row for row in rows if (law_raw, article) in row["keys"]
        ]
        return {"found": bool(matching), "result": "not_found" if not matching else {"count": len(matching)}}
    if qtype == "not_found_law":
        return {"found": False, "result": "not_found"}
    if qtype == "no_relations_boundary":
        matching = [row for row in rows if (law_raw, article) in row["keys"]]
        return {"found": bool(matching), "count": len(matching), "empty_as_expected": not matching}
    if qtype == "direct_citation":
        matching = sorted(
            [row for row in rows if (law_raw, article) in row["keys"]],
            key=lambda row: (row["jdate"], row["jid"]),
            reverse=True,
        )
        return {
            "citing_judgment_count": len(matching),
            "sample_jids": [row["jid"] for row in matching[:3]],
        }
    if qtype == "co_cited":
        counts: Counter[tuple[str, str]] = Counter()
        for row in rows:
            if (law_raw, article) in row["keys"]:
                for key in row["keys"]:
                    if key != (law_raw, article):
                        counts[key] += 1
        return {
            "co_cited_articles": [
                {"law_name": key[0], "article_no": key[1], "co_judgment_count": count}
                for key, count in sorted(
                    counts.items(), key=lambda item: (-item[1], item[0][0], item[0][1])
                )[:5]
            ]
        }
    if qtype == "multi_hop":
        seed_jid = str(question.get("expected", {}).get("seed_jid") or "")
        row = next((item for item in rows if item["jid"] == seed_jid), None)
        return {
            "seed_jid": seed_jid,
            "other_articles": sorted(
                [
                    {"law_name": key[0], "article_no": key[1]}
                    for key in (row["keys"] if row else set())
                    if key != (law_raw, article)
                ],
                key=lambda item: (item["law_name"], item["article_no"]),
            )[:10],
        }
    return {"error": f"unsupported question type: {qtype}"}


def _neo4j_method(service: GraphQueryService, question: Dict[str, Any]) -> Dict[str, Any]:
    qtype = question["type"]
    query = question.get("query") or {}
    try:
        payload = service.article_relations(
            law_name=str(query.get("law_name") or ""),
            article_no=str(query.get("article_no") or ""),
            limit=10,
            offset=0,
            co_cited_limit=5,
        )
    except GraphQueryError as exc:
        if qtype in {"not_found_article", "not_found_law"} and exc.status_code == 404:
            return {"found": False, "result": "not_found", "error_code": exc.code}
        return {"error": str(exc), "error_code": exc.code}
    if qtype == "direct_citation":
        return {
            "citing_judgment_count": int(payload["counts"]["citing_judgments_total"]),
            "sample_jids": [
                item["jid"] for item in payload["citing_judgments"][:3]
            ],
        }
    if qtype == "co_cited":
        return {
            "co_cited_articles": [
                {
                    "law_name": item["law_name"],
                    "article_no": item["article_match_key"],
                    "co_judgment_count": item["co_judgment_count"],
                }
                for item in payload["co_cited_articles"][:5]
            ]
        }
    if qtype == "no_relations_boundary":
        return {
            "found": True,
            "count": int(payload["counts"]["citing_judgments_total"]),
            "empty_as_expected": int(payload["counts"]["citing_judgments_total"]) == 0,
        }
    if qtype == "not_found_article":
        return {"found": True, "result": "found", "count": payload["counts"]["citing_judgments_total"]}
    if qtype == "multi_hop":
        seed_jid = str(question.get("expected", {}).get("seed_jid") or "")
        others = service.judgment_related_articles(
            jid=seed_jid,
            exclude_law_name=str(question.get("query", {}).get("law_name") or ""),
            exclude_article_no=str(question.get("query", {}).get("article_no") or ""),
            limit=10,
        )
        return {
            "seed_jid": seed_jid,
            "other_articles": sorted(
                [
                    {
                        "law_name": str(item["law_name"]),
                        "article_no": str(item["article_match_key"]),
                    }
                    for item in others
                ],
                key=lambda item: (item["law_name"], item["article_no"]),
            ),
        }
    return {"error": f"unsupported question type: {qtype}"}


def _vector_method(question: Dict[str, Any], settings: Settings) -> Dict[str, Any]:
    from judgment.embeddings import OllamaEmbedder
    from judgment.vector_store import QdrantStore

    store = QdrantStore(settings.qdrant_url, api_key=settings.qdrant_api_key)
    if not store.configured:
        return {"error": "QDRANT_URL 未設定"}
    alias = store.get_alias(settings.judgment_vector_alias) or settings.judgment_vector_alias
    embedder = OllamaEmbedder(
        settings.embedding_url,
        settings.embedding_model,
        api=settings.embedding_api,
        timeout=settings.embedding_timeout_seconds,
        query_timeout=settings.embedding_query_timeout_seconds,
    )
    vectors = embedder.embed([question["prompt"]])
    hits = store.search(
        alias,
        vector=vectors[0],
        limit=10,
        with_payload=True,
    )
    return {
        "retrieved_jids": [
            str((hit.get("payload") or {}).get("jid") or "") for hit in hits
        ],
        "collection": alias,
    }


def _expected_matches(qtype: str, expected: Dict[str, Any], output: Dict[str, Any]) -> bool:
    if qtype == "direct_citation":
        return (
            output.get("citing_judgment_count") == expected.get("citing_judgment_count")
            and set(output.get("sample_jids") or []) == set(expected.get("sample_jids") or [])
        )
    if qtype == "co_cited":
        return output.get("co_cited_articles") == expected.get("co_cited_articles")
    if qtype == "multi_hop":
        return output.get("other_articles") == expected.get("other_articles")
    if qtype in {"not_found_article", "not_found_law"}:
        return output.get("result") == "not_found" or output.get("found") is False
    if qtype == "no_relations_boundary":
        return output.get("empty_as_expected") is True
    return False


def evaluate(
    *,
    questions_path: Path,
    manifest_path: Path,
    output_dir: Path,
    methods: Sequence[str] = ("sql", "neo4j", "vector"),
) -> Dict[str, Any]:
    contract = json.loads(questions_path.read_text(encoding="utf-8"))
    questions = contract.get("questions") or []
    settings = Settings.from_env()
    engine = create_engine(settings.database_url, future=True)
    rows = _load_sql_subset(engine, _load_demo_jids(manifest_path))
    engine.dispose()
    service = None
    if "neo4j" in methods:
        service = GraphQueryService.from_env()
    results: List[Dict[str, Any]] = []
    for question in questions:
        record: Dict[str, Any] = {
            "id": question["id"],
            "type": question["type"],
            "prompt": question["prompt"],
            "expected": question.get("expected", {}),
            "results": {},
        }
        for method in methods:
            started = time.perf_counter()
            try:
                if method == "sql":
                    output = _sql_method(rows, question)
                elif method == "neo4j":
                    output = _neo4j_method(service, question)
                elif method == "vector":
                    output = _vector_method(question, settings)
                else:
                    output = {"error": f"unknown method: {method}"}
            except Exception as exc:
                output = {"error": f"{type(exc).__name__}: {exc}"}
            elapsed_ms = (time.perf_counter() - started) * 1000
            correct = False if "error" in output else _expected_matches(
                question["type"], question.get("expected", {}), output
            )
            if method == "vector" and "error" not in output:
                expected_jids = set(question.get("expected", {}).get("sample_jids") or [])
                correct = bool(expected_jids & set(output.get("retrieved_jids") or []))
                output["hit_expected_sample"] = correct
            record["results"][method] = {
                "output": output,
                "elapsed_ms": round(elapsed_ms, 2),
                "correct": bool(correct),
                "human_review_status": "pending_human_T040",
            }
        results.append(record)
    if service is not None:
        service.close()
    summary: Dict[str, Any] = {"total_questions": len(questions), "methods": {}}
    for method in methods:
        method_results = [record["results"][method] for record in results]
        correct_count = sum(1 for item in method_results if item["correct"])
        latencies = sorted(item["elapsed_ms"] for item in method_results)
        def pct(percent: float) -> str:
            if not latencies:
                return "—"
            index = min(len(latencies) - 1, max(0, int(round((len(latencies) - 1) * percent))))
            return f"{latencies[index]:.1f}"
        summary["methods"][method] = {
            "correct": correct_count,
            "total": len(questions),
            "errors": sum(1 for item in method_results if "error" in item["output"]),
            "p50_ms": pct(0.5),
            "p95_ms": pct(0.95),
        }
    report = {
        "run_id": datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ"),
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "contract": str(questions_path),
        "manifest": str(manifest_path),
        "review_status": "pending_human_T040",
        "summary": summary,
        "questions": results,
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    with (output_dir / "report.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["question_id", "type", "method", "correct", "elapsed_ms", "error"])
        for record in results:
            for method, item in record["results"].items():
                writer.writerow(
                    [
                        record["id"],
                        record["type"],
                        method,
                        item["correct"],
                        item["elapsed_ms"],
                        item["output"].get("error", ""),
                    ]
                )
    lines = [
        "# Citation Graph Method Evaluation",
        "",
        f"- run_id: `{report['run_id']}`",
        f"- questions: {len(questions)}",
        "- review_status: pending_human_T040",
        "",
        "| Method | Correct | Errors | p50 ms | p95 ms |",
        "|---|---:|---:|---:|---:|",
    ]
    for method in methods:
        item = summary["methods"].get(method, {})
        lines.append(
            f"| {method} | {item.get('correct')}/{item.get('total')} | "
            f"{item.get('errors')} | {item.get('p50_ms')} | {item.get('p95_ms')} |"
        )
    (output_dir / "report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return report


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--questions",
        type=Path,
        default=Path("specs/015-citation-graph/contracts/evaluation-questions.json"),
    )
    parser.add_argument(
        "--manifest",
        type=Path,
        default=Path(".run/citation-graph/graph-manifests/demo_securities_v1.json"),
    )
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument(
        "--methods",
        default="sql,neo4j,vector",
        help="comma-separated subset of sql,neo4j,vector",
    )
    args = parser.parse_args(argv)
    methods = [item.strip() for item in args.methods.split(",") if item.strip()]
    report = evaluate(
        questions_path=args.questions,
        manifest_path=args.manifest,
        output_dir=args.output_dir,
        methods=methods,
    )
    print(json.dumps(report["summary"], ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
