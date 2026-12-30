from __future__ import annotations

import os
import re
import threading
from collections import Counter
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Sequence

from ..judgment_citations import article_match_key

_ARTICLE_NUMBER_ONLY = re.compile(
    r"^[0-9０-９〇零一二三四五六七八九十百千萬億]+(?:[-－–—‑‒−之][0-9０-９〇零一二三四五六七八九十百千萬億]+)?$"
)
_ARTICLE_QUERY = re.compile(
    r"^(?:第)?[0-9０-９〇零一二三四五六七八九十百千萬億]+"
    r"(?:[-－–—‑‒−之][0-9０-９〇零一二三四五六七八九十百千萬億]+)?(?:條)?$"
)
_TRAILING_ARTICLE_QUERY = re.compile(
    r"^(.*?)((?:第)?[0-9０-９〇零一二三四五六七八九十百千萬億]+"
    r"(?:[-－–—‑‒−之][0-9０-９〇零一二三四五六七八九十百千萬億]+)?(?:條)?)$"
)

GRAPH_CITES_SEMANTIC_NOTE = "CITES 只代表判決引用條文，不代表違反、適用或判決結果。"
NODE_KIND_LABELS = {
    "article": "Article",
    "law": "Law",
    "judgment": "Judgment",
}
_GRAPH_ARTICLE_LIMIT = 8
_GRAPH_JUDGMENT_LIMIT = 6
_GRAPH_LAW_LIMIT = 4
_GRAPH_CO_CANDIDATE_LIMIT = 12


def normalize_article_query(value: str) -> str:
    """Accept shorthand like ``30`` / ``30條`` as well as ``第30條``."""

    text = str(value or "").strip()
    if not text:
        return ""
    if _ARTICLE_NUMBER_ONLY.match(text):
        return f"第{text}條"
    if not text.startswith("第") and (text.endswith("條") or "之" in text or re.search(r"[-－–—‑‒−]", text)):
        return f"第{text}"
    if text.startswith("第") and not text.endswith("條"):
        return f"{text}條"
    return text


class GraphQueryError(RuntimeError):
    def __init__(self, message: str, *, status_code: int = 503, code: str = "graph_unavailable") -> None:
        super().__init__(message)
        self.status_code = int(status_code)
        self.code = code


@dataclass(frozen=True)
class Neo4jConnectionConfig:
    uri: str
    user: str
    password: str


def neo4j_connection_config(profile: str = "demo_securities_v1") -> Neo4jConnectionConfig:
    if profile == "demo_securities_v1":
        prefix = ""
        uri = os.getenv("NEO4J_URI", "").strip()
    elif profile == "quality_sample_v1":
        prefix = "NEO4J_QUALITY_"
        uri = os.getenv("NEO4J_QUALITY_URI", "").strip()
    elif profile == "test":
        prefix = "NEO4J_TEST_"
        uri = os.getenv("NEO4J_TEST_URI", "").strip()
    else:
        raise GraphQueryError(f"不支援的 profile：{profile}", status_code=400, code="invalid_profile")
    env_prefix = prefix or "NEO4J_"
    user = os.getenv(f"{env_prefix}USER", "neo4j").strip() or "neo4j"
    password = os.getenv(f"{env_prefix}PASSWORD", "").strip()
    if not uri or not password:
        raise GraphQueryError(
            f"Neo4j 未設定（{profile}）：請設定 {env_prefix}URI／{env_prefix}PASSWORD。",
            status_code=503,
            code="neo4j_not_configured",
        )
    return Neo4jConnectionConfig(uri=uri, user=user, password=password)


def _normalize_search_text(value: Any) -> str:
    return re.sub(r"\s+", "", str(value or "")).casefold()


def _subsequence_start(needle: str, haystack: str) -> int:
    if not needle:
        return 0
    position = 0
    start = -1
    for index, char in enumerate(haystack):
        if char == needle[position]:
            if start < 0:
                start = index
            position += 1
            if position == len(needle):
                return start
    return -1


def _is_subsequence(needle: str, haystack: str) -> bool:
    return _subsequence_start(needle, haystack) >= 0


def _score_variants(
    variants: set[str],
    *,
    law_norm: str,
    article_norm: str,
    article_no_norm: str,
    display: str,
) -> int:
    best = -1
    for variant in variants:
        if article_norm == variant or article_no_norm == variant:
            best = max(best, 100)
        elif article_norm.startswith(variant) or article_no_norm.startswith(variant):
            best = max(best, 85)
        elif variant in article_norm or variant in article_no_norm:
            best = max(best, 75)
        elif variant == law_norm:
            best = max(best, 70)
        elif law_norm.startswith(variant):
            best = max(best, 65)
        elif variant in law_norm:
            best = max(best, 60)
        elif variant in display:
            best = max(best, 55)
        else:
            start = _subsequence_start(variant, display)
            if start >= 0:
                compactness = max(1, len(display) - len(variant))
                best = max(best, max(5, 30 - start - compactness // 8))
    return best


def _fuzzy_score(
    query: str,
    *,
    law_name: str,
    article_match_key: str,
    article_no: str,
    law_name_filter: str = "",
) -> int:
    normalized_query = _normalize_search_text(query)
    if not normalized_query:
        return -1
    normalized_law = _normalize_search_text(law_name)
    if law_name_filter:
        normalized_filter = _normalize_search_text(law_name_filter)
        if (
            normalized_filter != normalized_law
            and normalized_filter not in normalized_law
            and not _is_subsequence(normalized_filter, normalized_law)
        ):
            return -1
    normalized_article = _normalize_search_text(article_match_key)
    normalized_article_no = _normalize_search_text(article_no)
    display = f"{normalized_law}{normalized_article}{normalized_article_no}"
    variants = {normalized_query}
    shorthand = _normalize_search_text(normalize_article_query(query))
    if shorthand:
        variants.add(shorthand)
    return _score_variants(
        variants,
        law_norm=normalized_law,
        article_norm=normalized_article,
        article_no_norm=normalized_article_no,
        display=display,
    )


def _split_graph_query(query: str) -> tuple[str, str]:
    """Split a combined fuzzy query such as ``證券交易法 171``.

    Returns ``(article_query, law_filter)``. A query with a trailing article
    number is split into the law fragment and article fragment so the article
    catalog can rank exact article numbers instead of treating the whole
    phrase as a loose subsequence.
    """

    raw = str(query or "").strip()
    if not raw:
        return "", ""
    compact = "".join(raw.split())
    if "," in compact or re.search(r"[A-Za-z]", compact):
        return compact, ""
    parts = raw.split()
    if len(parts) >= 2 and _ARTICLE_QUERY.match(parts[-1]):
        return parts[-1], "".join(parts[:-1])
    if _ARTICLE_QUERY.match(compact):
        return compact, ""
    match = _TRAILING_ARTICLE_QUERY.match(compact)
    if match and match.group(1):
        return match.group(2), match.group(1)
    return compact, ""


def _normalize_node_kind(value: str) -> str:
    key = str(value or "").strip().lower()
    kind = NODE_KIND_LABELS.get(key)
    if not kind:
        raise GraphQueryError(
            "node_type 必須是 Article、Law 或 Judgment。",
            status_code=422,
            code="invalid_node_type",
        )
    return kind


def _law_match_score(query_norm: str, law_norm: str) -> int:
    if not query_norm or not law_norm:
        return -1
    if query_norm == law_norm:
        return 100
    if law_norm.startswith(query_norm):
        return 85
    if query_norm in law_norm:
        return 75
    start = _subsequence_start(query_norm, law_norm)
    if start >= 0:
        return max(5, 55 - start - max(1, len(law_norm) - len(query_norm)) // 8)
    return -1


def _scalar_props(value: Any) -> Dict[str, Any]:
    if not isinstance(value, dict):
        return {}
    result: Dict[str, Any] = {}
    for key, item in value.items():
        if item is None or isinstance(item, (str, int, float, bool)):
            result[str(key)] = item
        elif isinstance(item, (list, tuple)):
            result[str(key)] = [
                str(entry)
                for entry in item
                if entry is not None and isinstance(entry, (str, int, float, bool))
            ]
    return result


_ARTICLE_PROP_KEYS = (
    "article_uid",
    "article_no",
    "article_match_key",
    "article_key",
    "source_type",
    "law_key",
    "article_index",
    "import_run_id",
    "imported_at",
)
_LAW_PROP_KEYS = (
    "law_uid",
    "law_name",
    "law_key",
    "source_type",
    "law_level",
    "law_category",
    "import_run_id",
    "imported_at",
)
_JUDGMENT_PROP_KEYS = (
    "jid",
    "court_normalized",
    "jdate",
    "issue_month",
    "parser_version",
    "import_run_id",
    "imported_at",
)


def _pick_props(props: Any, keys: tuple[str, ...]) -> Dict[str, Any]:
    source = _scalar_props(props)
    picked = {key: source[key] for key in keys if key in source and source[key] != ""}
    return picked


def _article_node(
    article_props: Any,
    law_props: Any = None,
    *,
    hop: int,
    stats: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    props = _pick_props(article_props, _ARTICLE_PROP_KEYS)
    law_data = _scalar_props(law_props)
    law_name = str(law_data.get("law_name") or props.get("law_name") or props.get("law_key") or "")
    if law_name:
        props["law_name"] = law_name
    if law_data.get("law_uid") and not props.get("law_uid"):
        props["law_uid"] = str(law_data["law_uid"])
    article_uid_value = str(props.get("article_uid") or "")
    article_no = str(props.get("article_no") or props.get("article_match_key") or "條文")
    label = article_no
    title = f"{law_name} {article_no}".strip() or article_no
    return {
        "key": f"Article:{article_uid_value}",
        "kind": "Article",
        "id": article_uid_value,
        "label": label,
        "subtitle": law_name,
        "title": title,
        "properties": props,
        "hop": int(hop),
        "stats": dict(stats or {}),
    }


def _law_node(
    law_props: Any,
    *,
    hop: int,
    stats: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    props = _pick_props(law_props, _LAW_PROP_KEYS)
    law_uid_value = str(props.get("law_uid") or "")
    law_name = str(props.get("law_name") or props.get("law_key") or "法規")
    return {
        "key": f"Law:{law_uid_value}",
        "kind": "Law",
        "id": law_uid_value,
        "label": law_name,
        "subtitle": str(props.get("law_level") or props.get("source_type") or ""),
        "title": law_name,
        "properties": props,
        "hop": int(hop),
        "stats": dict(stats or {}),
    }


def _judgment_node(
    judgment_props: Any,
    *,
    hop: int,
    stats: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    props = _pick_props(judgment_props, _JUDGMENT_PROP_KEYS)
    jid = str(props.get("jid") or "")
    court = str(props.get("court_normalized") or "")
    jdate = str(props.get("jdate") or "")
    return {
        "key": f"Judgment:{jid}",
        "kind": "Judgment",
        "id": jid,
        "label": court or jid or "判決",
        "subtitle": jdate,
        "title": f"{court} · {jid}".strip(" ·") or jid,
        "properties": props,
        "hop": int(hop),
        "stats": dict(stats or {}),
    }


class GraphQueryService:
    """Read-only Neo4j queries for the demo citation graph."""

    def __init__(self, driver: Any, *, profile: str = "demo_securities_v1") -> None:
        if profile != "demo_securities_v1":
            raise GraphQueryError(
                "Graph API 只允許讀取 demo_securities_v1 容器。",
                status_code=403,
                code="graph_profile_forbidden",
            )
        self.driver = driver
        self.profile = profile
        self._article_catalog: Optional[List[Dict[str, Any]]] = None
        self._law_catalog: List[Dict[str, Any]] = []
        self._law_norm_set: set[str] = set()
        self._catalog_lock = threading.Lock()
        self._law_catalog_lock = threading.Lock()

    @classmethod
    def from_env(cls) -> "GraphQueryService":
        config = neo4j_connection_config("demo_securities_v1")
        try:
            from neo4j import GraphDatabase
        except ImportError as exc:  # pragma: no cover - dependency installed by project
            raise GraphQueryError(
                "未安裝 neo4j Python driver。",
                status_code=503,
                code="neo4j_driver_missing",
            ) from exc
        try:
            driver = GraphDatabase.driver(
                config.uri,
                auth=(config.user, config.password),
            )
        except Exception as exc:
            raise GraphQueryError(
                f"無法建立 Neo4j 連線：{exc}",
                status_code=503,
                code="neo4j_connect_failed",
            ) from exc
        return cls(driver)

    def close(self) -> None:
        close = getattr(self.driver, "close", None)
        if callable(close):
            close()

    def _run(self, query: str, **params: Any) -> List[Dict[str, Any]]:
        try:
            with self.driver.session() as session:
                result = session.run(query, **params)
                return [dict(row) for row in result]
        except GraphQueryError:
            raise
        except Exception as exc:
            raise GraphQueryError(
                f"Neo4j 查詢失敗：{exc}",
                status_code=503,
                code="neo4j_query_failed",
            ) from exc

    def _load_article_catalog(self) -> List[Dict[str, Any]]:
        if self._article_catalog is None:
            with self._catalog_lock:
                if self._article_catalog is None:
                    rows = self._run(
                        """
                        MATCH (a:Article)-[:PART_OF]->(l:Law)
                        RETURN l.law_name AS law_name,
                               l.source_type AS source_type,
                               l.law_key AS law_key,
                               l.law_uid AS law_uid,
                               a.article_uid AS article_uid,
                               a.article_no AS article_no,
                               a.article_match_key AS article_match_key,
                               a.article_index AS article_index
                        """
                    )
                    catalog: List[Dict[str, Any]] = []
                    law_catalog: Dict[tuple[str, str], Dict[str, Any]] = {}
                    for item in rows:
                        law_name = str(item.get("law_name") or "")
                        article_no = str(item.get("article_no") or "")
                        article_match_key = str(item.get("article_match_key") or "")
                        source_type = str(item.get("source_type") or "")
                        law_key = str(item.get("law_key") or "")
                        law_norm = _normalize_search_text(law_name)
                        article_norm = _normalize_search_text(article_match_key)
                        article_no_norm = _normalize_search_text(article_no)
                        record = dict(item)
                        record.update(
                            {
                                "law_name": law_name,
                                "source_type": source_type,
                                "law_key": law_key,
                                "law_uid": str(item.get("law_uid") or ""),
                                "article_uid": str(item.get("article_uid") or ""),
                                "article_no": article_no,
                                "article_match_key": article_match_key,
                                "_law_norm": law_norm,
                                "_article_norm": article_norm,
                                "_article_no_norm": article_no_norm,
                                "_display_norm": f"{law_norm}{article_norm}{article_no_norm}",
                            }
                        )
                        catalog.append(record)
                        law_catalog.setdefault(
                            (source_type, law_key),
                            {
                                "law_uid": record["law_uid"],
                                "law_name": law_name,
                                "law_key": law_key,
                                "source_type": source_type,
                                "_law_norm": law_norm,
                            },
                        )
                    catalog.sort(
                        key=lambda record: (
                            record["law_name"],
                            int(record.get("article_index") or 0),
                            record["article_no"],
                        )
                    )
                    self._law_catalog = sorted(
                        law_catalog.values(),
                        key=lambda record: (
                            record["law_name"],
                            record["source_type"],
                            record["law_key"],
                        ),
                    )
                    self._law_norm_set = {record["_law_norm"] for record in catalog}
                    self._article_catalog = catalog
        return self._article_catalog

    def _load_law_catalog(self) -> List[Dict[str, Any]]:
        if self._law_catalog:
            return self._law_catalog
        with self._law_catalog_lock:
            if not self._law_catalog:
                rows = self._run(
                    """
                    MATCH (l:Law)
                    RETURN l.law_uid AS law_uid,
                           l.law_name AS law_name,
                           l.law_key AS law_key,
                           l.source_type AS source_type,
                           l.law_level AS law_level,
                           l.law_category AS law_category,
                           l.import_run_id AS import_run_id,
                           l.imported_at AS imported_at
                    """
                )
                laws: List[Dict[str, Any]] = []
                for item in rows:
                    law_name = str(item.get("law_name") or "")
                    record = {
                        key: value
                        for key, value in item.items()
                        if value is not None and value != ""
                    }
                    record["law_name"] = law_name
                    record["law_uid"] = str(item.get("law_uid") or "")
                    record["source_type"] = str(item.get("source_type") or "")
                    record["law_key"] = str(item.get("law_key") or "")
                    record["_law_norm"] = _normalize_search_text(law_name)
                    laws.append(record)
                laws.sort(
                    key=lambda record: (
                        record["law_name"],
                        record["source_type"],
                        record["law_key"],
                    )
                )
                self._law_catalog = laws
                self._law_norm_set.update(record["_law_norm"] for record in laws)
        return self._law_catalog

    def _law_candidates(
        self,
        query: str,
        *,
        exact_only_if_present: bool = False,
    ) -> List[tuple[int, Dict[str, Any]]]:
        normalized = _normalize_search_text(query)
        if not normalized:
            return []
        laws = self._load_law_catalog()
        if exact_only_if_present:
            exact = [law for law in laws if law["_law_norm"] == normalized]
            if exact:
                return [(100, law) for law in exact]
        scored: List[tuple[int, int, Dict[str, Any]]] = []
        for index, law in enumerate(laws):
            score = _law_match_score(normalized, law["_law_norm"])
            if score > 0:
                scored.append((score, index, law))
        scored.sort(key=lambda entry: (-entry[0], entry[1]))
        return [(score, law) for score, _, law in scored]

    @staticmethod
    def _article_catalog_record(
        article_props: Any,
        law_props: Any,
    ) -> Optional[Dict[str, Any]]:
        if not isinstance(article_props, dict):
            return None
        law = law_props if isinstance(law_props, dict) else {}
        article_uid_value = str(article_props.get("article_uid") or "")
        if not article_uid_value:
            return None
        law_name = str(law.get("law_name") or "")
        source_type = str(
            article_props.get("source_type") or law.get("source_type") or ""
        )
        law_key = str(article_props.get("law_key") or law.get("law_key") or "")
        article_no = str(article_props.get("article_no") or "")
        article_match_value = str(article_props.get("article_match_key") or "")
        record: Dict[str, Any] = {
            "law_uid": str(law.get("law_uid") or article_props.get("law_uid") or ""),
            "law_name": law_name,
            "law_key": law_key,
            "source_type": source_type,
            "article_uid": article_uid_value,
            "article_no": article_no,
            "article_match_key": article_match_value,
            "article_key": str(article_props.get("article_key") or ""),
            "article_index": int(article_props.get("article_index") or 0),
            "import_run_id": str(article_props.get("import_run_id") or ""),
            "imported_at": str(article_props.get("imported_at") or ""),
        }
        law_norm = _normalize_search_text(law_name)
        article_norm = _normalize_search_text(article_match_value)
        article_no_norm = _normalize_search_text(article_no)
        record.update(
            {
                "_law_norm": law_norm,
                "_article_norm": article_norm,
                "_article_no_norm": article_no_norm,
                "_display_norm": f"{law_norm}{article_norm}{article_no_norm}",
            }
        )
        return record

    @staticmethod
    def _article_query_parts(query: str) -> tuple[str, str]:
        text = str(query or "").strip()
        if not text:
            return "", ""
        exact_key = article_match_key(normalize_article_query(text))
        fragment = re.sub(r"[第條\s]", "", text)
        if not fragment:
            fragment = text
        return exact_key, fragment

    def _fetch_articles_for_laws(
        self,
        law_uids: Sequence[str],
        *,
        article_query: str = "",
        limit: int = 1200,
    ) -> List[Dict[str, Any]]:
        if not law_uids:
            return []
        exact_key, fragment = self._article_query_parts(article_query)
        rows = self._run(
            """
            MATCH (l:Law)
            WHERE l.law_uid IN $law_uids
            MATCH (a:Article)-[:PART_OF]->(l)
            WHERE $has_filter = false
               OR a.article_match_key = $exact_key
               OR a.article_match_key CONTAINS $fragment
               OR a.article_no CONTAINS $fragment
            RETURN properties(a) AS article, properties(l) AS law
            ORDER BY CASE
                       WHEN $exact_key <> '' AND a.article_match_key = $exact_key THEN 0
                       ELSE 1
                     END,
                     l.law_name ASC,
                     a.article_index ASC,
                     a.article_no ASC
            LIMIT $limit
            """,
            law_uids=list(law_uids),
            has_filter=bool(exact_key or fragment),
            exact_key=exact_key,
            fragment=fragment,
            limit=max(1, min(int(limit), 2000)),
        )
        records: List[Dict[str, Any]] = []
        for row in rows:
            record = self._article_catalog_record(
                row.get("article"),
                row.get("law"),
            )
            if record is not None:
                records.append(record)
        return records

    def _fetch_articles_by_query(
        self,
        query: str,
        *,
        limit: int = 400,
    ) -> List[Dict[str, Any]]:
        exact_key, fragment = self._article_query_parts(query)
        if not exact_key and not fragment:
            return []
        rows = self._run(
            """
            MATCH (a:Article)
            WHERE a.article_match_key = $exact_key
               OR a.article_match_key CONTAINS $fragment
               OR a.article_no CONTAINS $fragment
            MATCH (a)-[:PART_OF]->(l:Law)
            RETURN properties(a) AS article, properties(l) AS law
            ORDER BY CASE WHEN a.article_match_key = $exact_key THEN 0 ELSE 1 END,
                     l.law_name ASC,
                     a.article_no ASC
            LIMIT $limit
            """,
            exact_key=exact_key,
            fragment=fragment,
            limit=max(1, min(int(limit), 800)),
        )
        records: List[Dict[str, Any]] = []
        for row in rows:
            record = self._article_catalog_record(
                row.get("article"),
                row.get("law"),
            )
            if record is not None:
                records.append(record)
        return records

    @staticmethod
    def _score_article_records(
        records: Sequence[Dict[str, Any]],
        query: str,
    ) -> List[tuple[int, Dict[str, Any]]]:
        normalized_query = _normalize_search_text(query)
        if not normalized_query:
            return []
        variants = {normalized_query}
        shorthand = _normalize_search_text(normalize_article_query(query))
        if shorthand:
            variants.add(shorthand)
        scored: List[tuple[int, int, Dict[str, Any]]] = []
        for index, item in enumerate(records):
            score = _score_variants(
                variants,
                law_norm=item["_law_norm"],
                article_norm=item["_article_norm"],
                article_no_norm=item["_article_no_norm"],
                display=item["_display_norm"],
            )
            if score >= 0:
                scored.append((score, index, item))
        scored.sort(key=lambda entry: (-entry[0], entry[1]))
        return [(score, item) for score, _, item in scored]

    def _search_article_records(
        self,
        query: str,
        *,
        law_name: str = "",
    ) -> List[tuple[int, Dict[str, Any]]]:
        raw = str(query or "").strip()
        if not raw:
            return []
        article_query, parsed_law_filter = _split_graph_query(raw)
        effective_law_filter = str(law_name or "").strip() or parsed_law_filter
        compact = "".join(raw.split())
        if effective_law_filter:
            law_candidates = self._law_candidates(
                effective_law_filter,
                exact_only_if_present=True,
            )
            law_uids = [
                str(law.get("law_uid") or "")
                for _, law in law_candidates[:8]
                if law.get("law_uid")
            ]
            if not law_uids:
                return []
            records = self._fetch_articles_for_laws(
                law_uids,
                article_query=article_query or raw,
            )
            score_query = article_query or raw
            return self._score_article_records(records, score_query)
        if _ARTICLE_QUERY.match(compact):
            records = self._fetch_articles_by_query(compact)
            return self._score_article_records(records, compact)
        law_candidates = self._law_candidates(compact)
        law_uids = [
            str(law.get("law_uid") or "")
            for _, law in law_candidates[:6]
            if law.get("law_uid")
        ]
        if not law_uids:
            return []
        records = self._fetch_articles_for_laws(law_uids)
        return self._score_article_records(records, compact)

    def search_articles(
        self,
        query: str,
        *,
        limit: int = 20,
        law_name: str = "",
    ) -> List[Dict[str, Any]]:
        needle = str(query or "").strip()
        if not needle:
            raise GraphQueryError("查詢字串不可為空。", status_code=422, code="invalid_query")
        limit = max(1, min(int(limit), 50))
        scored = self._search_article_records(needle, law_name=law_name)
        return [
            {
                "law_name": str(item.get("law_name") or ""),
                "source_type": str(item.get("source_type") or ""),
                "law_key": str(item.get("law_key") or ""),
                "law_uid": str(item.get("law_uid") or ""),
                "article_no": str(item.get("article_no") or ""),
                "article_match_key": str(item.get("article_match_key") or ""),
                "article_uid": str(item.get("article_uid") or ""),
            }
            for _, item in scored[:limit]
        ]

    def search_nodes(
        self,
        query: str,
        *,
        limit: int = 12,
    ) -> List[Dict[str, Any]]:
        """Fuzzy-search Law, Article and Judgment nodes for graph exploration."""

        raw = str(query or "").strip()
        if not raw:
            raise GraphQueryError("查詢字串不可為空。", status_code=422, code="invalid_query")
        limit = max(1, min(int(limit), 30))
        compact = "".join(raw.split())
        _, law_filter = _split_graph_query(raw)
        article_scored = self._search_article_records(raw)

        candidates: List[tuple[int, int, int, Dict[str, Any]]] = []
        for index, (score, item) in enumerate(article_scored):
            node = _article_node(
                item,
                {
                    "law_name": item.get("law_name"),
                    "law_uid": item.get("law_uid"),
                    "source_type": item.get("source_type"),
                    "law_key": item.get("law_key"),
                },
                hop=0,
            )
            node["stats"] = {}
            candidates.append((score, 0, index, node))

        for law_index, (score, law) in enumerate(self._law_candidates(compact)):
            candidates.append((score, 1, law_index, _law_node(law, hop=0)))

        looks_like_jid = "," in compact or re.search(r"[A-Za-z]", compact) is not None
        if (
            len(compact) >= 2
            and (looks_like_jid or (not law_filter and not _ARTICLE_QUERY.match(compact)))
        ):
            rows = self._run(
                """
                MATCH (j:Judgment)
                WHERE toLower(j.jid) CONTAINS $needle_lower
                   OR j.court_normalized CONTAINS $needle
                   OR j.jdate CONTAINS $needle
                RETURN properties(j) AS judgment
                ORDER BY CASE
                           WHEN toLower(j.jid) = $needle_lower THEN 0
                           WHEN toLower(j.jid) STARTS WITH $needle_lower THEN 1
                           ELSE 2
                         END,
                         j.jdate DESC,
                         j.jid ASC
                LIMIT $limit
                """,
                needle=compact,
                needle_lower=compact.lower(),
                limit=min(6, limit),
            )
            compact_lower = compact.lower()
            for index, row in enumerate(rows):
                props = row.get("judgment") if isinstance(row, dict) else None
                if not isinstance(props, dict):
                    continue
                jid = str(props.get("jid") or "")
                court = str(props.get("court_normalized") or "")
                jdate = str(props.get("jdate") or "")
                jid_lower = jid.lower()
                if jid_lower == compact_lower:
                    score = 110
                elif jid_lower.startswith(compact_lower):
                    score = 95
                elif compact_lower in jid_lower:
                    score = 80
                elif court and court == compact:
                    score = 90
                elif court and compact in court:
                    score = 75
                elif jdate and compact in jdate:
                    score = 60
                else:
                    score = 40
                node = _judgment_node(props, hop=0)
                node["stats"] = {}
                candidates.append((score, 2, index, node))

        candidates.sort(key=lambda entry: (-entry[0], entry[1], entry[2]))
        return [item for _, _, _, item in candidates[:limit]]

    def judgment_related_articles(
        self,
        *,
        jid: str,
        exclude_law_name: str = "",
        exclude_article_no: str = "",
        limit: int = 20,
    ) -> List[Dict[str, Any]]:
        if not str(jid or "").strip():
            raise GraphQueryError("jid 不可為空。", status_code=422, code="invalid_jid")
        exclude_article_key = article_match_key(
            normalize_article_query(exclude_article_no)
        ) if exclude_article_no else ""
        rows = self._run(
            """
            MATCH (j:Judgment {jid: $jid})-[:CITES]->(a:Article)
            MATCH (a)-[:PART_OF]->(l:Law)
            WHERE NOT (l.law_name = $exclude_law_name AND a.article_match_key = $exclude_article_key)
            RETURN l.law_name AS law_name,
                   a.article_no AS article_no,
                   a.article_match_key AS article_match_key
            ORDER BY l.law_name ASC, a.article_no ASC
            LIMIT $limit
            """,
            jid=str(jid),
            exclude_law_name=str(exclude_law_name or ""),
            exclude_article_key=exclude_article_key,
            limit=max(1, min(int(limit), 50)),
        )
        return rows

    def article_relations(
        self,
        *,
        law_name: str,
        article_no: str,
        source_type: str = "",
        limit: int = 10,
        offset: int = 0,
        co_cited_limit: int = 20,
    ) -> Dict[str, Any]:
        law_name = str(law_name or "").strip()
        article_no = str(article_no or "").strip()
        if not law_name or not article_no:
            raise GraphQueryError(
                "law_name 與 article_no 為必要參數。",
                status_code=422,
                code="missing_query_parameters",
            )
        limit = max(1, min(int(limit), 100))
        offset = max(0, int(offset))
        co_cited_limit = max(1, min(int(co_cited_limit), 50))
        normalized_article = article_match_key(normalize_article_query(article_no))
        source_filter = str(source_type or "").strip()
        rows = self._run(
            """
            MATCH (a:Article)-[:PART_OF]->(l:Law)
            WHERE l.law_name = $law_name
              AND a.article_match_key = $article_match_key
              AND ($source_type = '' OR a.source_type = $source_type)
            RETURN a.article_uid AS article_uid,
                   a.source_type AS source_type,
                   a.law_key AS law_key,
                   a.article_match_key AS article_match_key,
                   a.article_no AS article_no,
                   a.article_key AS article_key,
                   l.law_uid AS law_uid,
                   l.law_name AS law_name,
                   a.import_run_id AS import_run_id,
                   a.imported_at AS imported_at
            ORDER BY a.source_type ASC, a.law_key ASC
            LIMIT 1
            """,
            law_name=law_name,
            article_match_key=normalized_article,
            source_type=source_filter,
        )
        if not rows:
            raise GraphQueryError(
                "找不到指定的現行法規條文。",
                status_code=404,
                code="article_not_found",
            )
        article = rows[0]
        article_uid = str(article.get("article_uid") or "")
        total_rows = self._run(
            """
            MATCH (j:Judgment)-[:CITES]->(a:Article {article_uid: $article_uid})
            RETURN count(j) AS total
            """,
            article_uid=article_uid,
        )
        total = int(total_rows[0]["total"] if total_rows else 0)
        citing_rows = self._run(
            """
            MATCH (j:Judgment)-[r:CITES]->(a:Article {article_uid: $article_uid})
            RETURN j.jid AS jid,
                   j.court_normalized AS court_normalized,
                   j.jdate AS jdate,
                   j.content_hash AS content_hash,
                   j.citations_hash AS citations_hash,
                   j.parser_version AS parser_version,
                   r.citation_texts AS citation_texts,
                   r.import_run_id AS import_run_id,
                   r.imported_at AS imported_at
            ORDER BY j.jdate DESC, j.jid DESC
            SKIP $offset LIMIT $limit
            """,
            article_uid=article_uid,
            offset=offset,
            limit=limit,
        )
        co_rows = self._run(
            """
            MATCH (j:Judgment)-[:CITES]->(target:Article {article_uid: $article_uid})
            MATCH (j)-[:CITES]->(other:Article)
            WHERE other.article_uid <> $article_uid
            MATCH (other)-[:PART_OF]->(l:Law)
            RETURN l.law_name AS law_name,
                   l.source_type AS source_type,
                   l.law_key AS law_key,
                   other.article_no AS article_no,
                   other.article_match_key AS article_match_key,
                   other.article_uid AS article_uid,
                   count(DISTINCT j) AS co_judgment_count
            ORDER BY co_judgment_count DESC, l.law_name ASC, other.article_no ASC
            LIMIT $co_limit
            """,
            article_uid=article_uid,
            co_limit=co_cited_limit,
        )
        return {
            "profile": self.profile,
            "article": {
                "law_name": str(article.get("law_name") or ""),
                "source_type": str(article.get("source_type") or ""),
                "law_key": str(article.get("law_key") or ""),
                "article_no": str(article.get("article_no") or ""),
                "article_match_key": str(article.get("article_match_key") or ""),
                "article_key": str(article.get("article_key") or ""),
                "article_uid": article_uid,
                "law_uid": str(article.get("law_uid") or ""),
                "import_run_id": str(article.get("import_run_id") or ""),
                "imported_at": str(article.get("imported_at") or ""),
            },
            "co_cited_articles": [
                {
                    "law_name": str(row.get("law_name") or ""),
                    "source_type": str(row.get("source_type") or ""),
                    "law_key": str(row.get("law_key") or ""),
                    "article_no": str(row.get("article_no") or ""),
                    "article_match_key": str(row.get("article_match_key") or ""),
                    "article_uid": str(row.get("article_uid") or ""),
                    "co_judgment_count": int(row.get("co_judgment_count") or 0),
                }
                for row in co_rows
            ],
            "citing_judgments": [
                {
                    "jid": str(row.get("jid") or ""),
                    "court_normalized": str(row.get("court_normalized") or ""),
                    "jdate": str(row.get("jdate") or ""),
                    "content_hash": str(row.get("content_hash") or ""),
                    "citations_hash": str(row.get("citations_hash") or ""),
                    "parser_version": str(row.get("parser_version") or ""),
                    "citation_texts": list(row.get("citation_texts") or []),
                    "import_run_id": str(row.get("import_run_id") or ""),
                    "imported_at": str(row.get("imported_at") or ""),
                }
                for row in citing_rows
            ],
            "counts": {
                "citing_judgments_total": total,
                "co_cited_articles_returned": len(co_rows),
                "limit": limit,
                "offset": offset,
            },
            "semantic_note": "CITES 只代表判決引用條文，不代表違反、適用或判決結果。",
            "warnings": [],
        }

    def node_neighborhood(
        self,
        *,
        node_type: str = "",
        node_id: str = "",
        query: str = "",
        depth: int = 2,
    ) -> Dict[str, Any]:
        """Return an interactive 2-hop (by default) citation graph payload."""

        depth = max(1, min(int(depth), 4))
        node_id = str(node_id or "").strip()
        if not node_id:
            needle = str(query or "").strip()
            if not needle:
                raise GraphQueryError(
                    "請提供 node_type/node_id 或查詢字串。",
                    status_code=422,
                    code="missing_node_reference",
                )
            matches = self.search_nodes(needle, limit=1)
            if not matches:
                raise GraphQueryError(
                    "找不到符合的法規、條文或判決。",
                    status_code=404,
                    code="graph_node_not_found",
                )
            kind = str(matches[0]["kind"])
            node_id = str(matches[0]["id"])
        else:
            kind = _normalize_node_kind(node_type)

        limits = {
            "articles": _GRAPH_ARTICLE_LIMIT,
            "judgments": _GRAPH_JUDGMENT_LIMIT,
            "laws": _GRAPH_LAW_LIMIT,
        }
        nodes: Dict[str, Dict[str, Any]] = {}
        edges: Dict[str, Dict[str, Any]] = {}
        warnings: List[str] = []
        truncated = False

        def add_node(node: Dict[str, Any]) -> Dict[str, Any]:
            return nodes.setdefault(node["key"], node)

        def add_edge(
            edge_kind: str,
            source_key: str,
            target_key: str,
            properties: Optional[Dict[str, Any]] = None,
        ) -> None:
            if source_key not in nodes or target_key not in nodes:
                return
            key = f"{edge_kind}:{source_key}->{target_key}"
            edges.setdefault(
                key,
                {
                    "key": key,
                    "kind": edge_kind,
                    "label": "屬於" if edge_kind == "PART_OF" else "引用",
                    "source": source_key,
                    "target": target_key,
                    "properties": dict(properties or {}),
                },
            )

        def add_warning(message: str) -> None:
            if message not in warnings:
                warnings.append(message)

        if kind == "Article":
            rows = self._run(
                """
                MATCH (a:Article {article_uid: $uid})-[:PART_OF]->(l:Law)
                RETURN properties(a) AS article, properties(l) AS law
                LIMIT 1
                """,
                uid=node_id,
            )
            if not rows:
                raise GraphQueryError(
                    "找不到指定的條文節點。",
                    status_code=404,
                    code="graph_node_not_found",
                )
            article_props = rows[0].get("article")
            law_props = rows[0].get("law")
            if not isinstance(article_props, dict):
                article_props = {}
            if not isinstance(law_props, dict):
                law_props = {}
            center = add_node(_article_node(article_props, law_props, hop=0))
            center_key = center["key"]
            if law_props.get("law_uid"):
                law_node = add_node(_law_node(law_props, hop=1))
                add_edge("PART_OF", center_key, law_node["key"])

            total_rows = self._run(
                """
                MATCH (j:Judgment)-[:CITES]->(:Article {article_uid: $uid})
                RETURN count(j) AS total
                """,
                uid=node_id,
            )
            total_citing = int(total_rows[0].get("total") or 0) if total_rows else 0
            center["stats"]["citing_judgments_total"] = total_citing
            co_nodes_by_uid: Dict[str, Dict[str, Any]] = {}
            if total_citing == 0:
                add_warning("目前展示子集沒有引用此條文的判決。")
            else:
                co_candidates: List[Dict[str, Any]] = []
                co_rows: List[Dict[str, Any]] = []
                if depth >= 2:
                    co_rows = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(target:Article {article_uid: $uid})
                        MATCH (j)-[:CITES]->(other:Article)
                        WHERE other.article_uid <> $uid
                        MATCH (other)-[:PART_OF]->(l:Law)
                        WITH other, l, count(DISTINCT j) AS co_count
                        ORDER BY co_count DESC, l.law_name ASC, other.article_no ASC
                        LIMIT $co_limit
                        RETURN properties(other) AS article,
                               properties(l) AS law,
                               co_count
                        """,
                        uid=node_id,
                        co_limit=_GRAPH_CO_CANDIDATE_LIMIT,
                    )
                    for row in co_rows:
                        a_props = row.get("article")
                        l_props = row.get("law")
                        if not isinstance(a_props, dict):
                            continue
                        co_candidates.append(
                            {
                                "article": a_props,
                                "law": l_props if isinstance(l_props, dict) else {},
                                "co_count": int(row.get("co_count") or 0),
                            }
                        )

                added_judgments = 0
                if depth >= 2 and co_candidates:
                    top_uids = [
                        str(item["article"].get("article_uid") or "")
                        for item in co_candidates
                        if item["article"].get("article_uid")
                    ]
                    bridge_rows = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article {article_uid: $uid})
                        MATCH (j)-[:CITES]->(o:Article)
                        WHERE o.article_uid IN $top_uids
                        WITH j, collect(DISTINCT o.article_uid) AS related_uids
                        ORDER BY size(related_uids) DESC, j.jdate DESC, j.jid ASC
                        LIMIT $limit
                        RETURN properties(j) AS judgment, related_uids
                        """,
                        uid=node_id,
                        top_uids=top_uids,
                        limit=_GRAPH_JUDGMENT_LIMIT,
                    )
                    selected_uids: set[str] = set()
                    for row in bridge_rows:
                        for uid in row.get("related_uids") or []:
                            selected_uids.add(str(uid))
                    for candidate in co_candidates:
                        uid = str(candidate["article"].get("article_uid") or "")
                        if not uid or uid not in selected_uids:
                            continue
                        if len(co_nodes_by_uid) >= _GRAPH_ARTICLE_LIMIT:
                            truncated = True
                            continue
                        co_node = add_node(
                            _article_node(
                                candidate["article"],
                                candidate["law"],
                                hop=2,
                                stats={"co_judgment_count": candidate["co_count"]},
                            )
                        )
                        co_nodes_by_uid[uid] = co_node
                    for row in bridge_rows:
                        j_props = row.get("judgment")
                        if not isinstance(j_props, dict):
                            continue
                        judgment_node = add_node(_judgment_node(j_props, hop=1))
                        added_judgments += 1
                        add_edge("CITES", judgment_node["key"], center_key)
                        for uid in row.get("related_uids") or []:
                            co_node = co_nodes_by_uid.get(str(uid))
                            if co_node:
                                add_edge("CITES", judgment_node["key"], co_node["key"])
                    if co_nodes_by_uid and len(co_rows) >= _GRAPH_CO_CANDIDATE_LIMIT:
                        truncated = True
                        add_warning(
                            f"共引條文最多顯示 {_GRAPH_ARTICLE_LIMIT} 條（依共同引用判決數排序）。"
                        )
                if added_judgments == 0 and total_citing > 0:
                    recent_rows = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(:Article {article_uid: $uid})
                        RETURN properties(j) AS judgment
                        ORDER BY j.jdate DESC, j.jid DESC
                        LIMIT $limit
                        """,
                        uid=node_id,
                        limit=_GRAPH_JUDGMENT_LIMIT,
                    )
                    for row in recent_rows:
                        j_props = row.get("judgment")
                        if not isinstance(j_props, dict):
                            continue
                        judgment_node = add_node(_judgment_node(j_props, hop=1))
                        added_judgments += 1
                        add_edge("CITES", judgment_node["key"], center_key)
                    if depth >= 2 and total_citing > 0 and not co_candidates:
                        add_warning("目前沒有可顯示的共引條文。")
                if total_citing > added_judgments:
                    truncated = True
                    add_warning(
                        f"引用判決共 {total_citing} 筆，圖中僅顯示 {added_judgments} 筆代表性判決。"
                    )
                if depth >= 2 and co_candidates and total_citing > 0:
                    co_shown = sum(
                        1 for node in nodes.values() if node["hop"] == 2
                    )
                    if co_shown == 0:
                        add_warning("目前沒有可顯示的共引條文。")
            if depth >= 3 and co_nodes_by_uid:
                co_uids = list(co_nodes_by_uid.keys())
                law_rows = self._run(
                    """
                    MATCH (a:Article)-[:PART_OF]->(l:Law)
                    WHERE a.article_uid IN $co_uids
                    RETURN properties(a) AS article, properties(l) AS law
                    """,
                    co_uids=co_uids,
                )
                third_laws: Dict[str, Dict[str, Any]] = {}
                for row in law_rows:
                    a_props = row.get("article")
                    l_props = row.get("law")
                    if not isinstance(a_props, dict) or not isinstance(l_props, dict):
                        continue
                    co_node = co_nodes_by_uid.get(str(a_props.get("article_uid") or ""))
                    if not co_node:
                        continue
                    law_node_data = _law_node(l_props, hop=3)
                    if law_node_data["id"] in third_laws:
                        law_node = third_laws[law_node_data["id"]]
                    elif len(third_laws) >= _GRAPH_LAW_LIMIT:
                        truncated = True
                        continue
                    else:
                        law_node = add_node(law_node_data)
                        third_laws[law_node_data["id"]] = law_node
                    add_edge("PART_OF", co_node["key"], law_node["key"])
                if len(third_laws) >= _GRAPH_LAW_LIMIT and len(law_rows) > len(third_laws):
                    add_warning(f"第 3 層法規最多顯示 {_GRAPH_LAW_LIMIT} 個。")
                third_judgments = self._run(
                    """
                    MATCH (j:Judgment)-[:CITES]->(a:Article)
                    WHERE a.article_uid IN $co_uids
                      AND NOT EXISTS {
                        MATCH (j)-[:CITES]->(:Article {article_uid: $center_uid})
                      }
                    WITH j, collect(DISTINCT a.article_uid) AS cited_uids
                    ORDER BY size(cited_uids) DESC, j.jdate DESC, j.jid ASC
                    LIMIT $limit
                    RETURN properties(j) AS judgment, cited_uids
                    """,
                    co_uids=co_uids,
                    center_uid=node_id,
                    limit=_GRAPH_JUDGMENT_LIMIT,
                )
                for row in third_judgments:
                    j_props = row.get("judgment")
                    if not isinstance(j_props, dict):
                        continue
                    judgment_node = add_node(_judgment_node(j_props, hop=3))
                    for uid in row.get("cited_uids") or []:
                        co_node = co_nodes_by_uid.get(str(uid))
                        if co_node:
                            add_edge("CITES", judgment_node["key"], co_node["key"])
                if len(third_judgments) >= _GRAPH_JUDGMENT_LIMIT:
                    truncated = True
                    add_warning(
                        f"第 3 層引用判決最多顯示 {_GRAPH_JUDGMENT_LIMIT} 筆代表性節點。"
                    )
            if depth >= 4:
                third_judgment_nodes = [
                    node
                    for node in nodes.values()
                    if node["kind"] == "Judgment" and node["hop"] == 3
                ]
                if third_judgment_nodes:
                    existing_article_uids = [node_id] + list(co_nodes_by_uid.keys())
                    fourth_articles = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article)
                        WHERE j.jid IN $jids
                        WITH a, collect(DISTINCT j.jid) AS judgment_jids
                        WHERE NOT a.article_uid IN $existing_uids
                        MATCH (a)-[:PART_OF]->(l:Law)
                        WITH a, l, judgment_jids
                        ORDER BY size(judgment_jids) DESC, l.law_name ASC, a.article_no ASC
                        LIMIT $limit
                        RETURN properties(a) AS article,
                               properties(l) AS law,
                               judgment_jids
                        """,
                        jids=[node["id"] for node in third_judgment_nodes],
                        existing_uids=existing_article_uids,
                        limit=_GRAPH_ARTICLE_LIMIT,
                    )
                    for row in fourth_articles:
                        a_props = row.get("article")
                        l_props = row.get("law")
                        if not isinstance(a_props, dict):
                            continue
                        article_node = add_node(
                            _article_node(
                                a_props,
                                l_props if isinstance(l_props, dict) else {},
                                hop=4,
                                stats={
                                    "shared_with_selected_judgments": len(
                                        row.get("judgment_jids") or []
                                    )
                                },
                            )
                        )
                        for jid in row.get("judgment_jids") or []:
                            judgment_node = nodes.get(f"Judgment:{jid}")
                            if judgment_node:
                                add_edge(
                                    "CITES",
                                    judgment_node["key"],
                                    article_node["key"],
                                )
                    if len(fourth_articles) >= _GRAPH_ARTICLE_LIMIT:
                        truncated = True
                        add_warning(
                            f"第 4 層延伸條文最多顯示 {_GRAPH_ARTICLE_LIMIT} 條代表性節點。"
                        )

        elif kind == "Judgment":
            rows = self._run(
                """
                MATCH (j:Judgment {jid: $jid})
                RETURN properties(j) AS judgment
                LIMIT 1
                """,
                jid=node_id,
            )
            if not rows:
                raise GraphQueryError(
                    "找不到指定的判決節點。",
                    status_code=404,
                    code="graph_node_not_found",
                )
            judgment_props = rows[0].get("judgment")
            if not isinstance(judgment_props, dict):
                judgment_props = {}
            center = add_node(_judgment_node(judgment_props, hop=0))
            center_key = center["key"]
            total_rows = self._run(
                """
                MATCH (:Judgment {jid: $jid})-[:CITES]->(a:Article)
                RETURN count(DISTINCT a) AS total
                """,
                jid=node_id,
            )
            cited_total = int(total_rows[0].get("total") or 0) if total_rows else 0
            center["stats"]["cited_articles_total"] = cited_total
            article_rows = self._run(
                """
                MATCH (:Judgment {jid: $jid})-[:CITES]->(a:Article)
                MATCH (a)-[:PART_OF]->(l:Law)
                RETURN properties(a) AS article, properties(l) AS law
                ORDER BY l.law_name ASC, a.article_index ASC, a.article_no ASC
                LIMIT $limit
                """,
                jid=node_id,
                limit=_GRAPH_ARTICLE_LIMIT,
            )
            articles_by_uid: Dict[str, Dict[str, Any]] = {}
            law_by_uid: Dict[str, Dict[str, Any]] = {}
            for row in article_rows:
                a_props = row.get("article")
                l_props = row.get("law")
                if not isinstance(a_props, dict):
                    continue
                law_data = l_props if isinstance(l_props, dict) else {}
                article_node = add_node(_article_node(a_props, law_data, hop=1))
                articles_by_uid[article_node["id"]] = article_node
                add_edge("CITES", center_key, article_node["key"])
                law_uid_value = str(law_data.get("law_uid") or "")
                if law_uid_value:
                    law_by_uid[law_uid_value] = _law_node(law_data, hop=2)
            if not articles_by_uid:
                add_warning("此判決在目前展示子集沒有已解析的引用條文。")
            elif cited_total > len(articles_by_uid):
                truncated = True
                add_warning(
                    f"引用條文共 {cited_total} 條，圖中僅顯示 {len(articles_by_uid)} 條。"
                )
            other_rows: List[Dict[str, Any]] = []
            if depth >= 2 and articles_by_uid:
                for law_node_data in list(law_by_uid.values())[:_GRAPH_LAW_LIMIT]:
                    law_node = add_node(law_node_data)
                    for article_node in articles_by_uid.values():
                        if article_node["properties"].get("law_uid") == law_node["id"]:
                            add_edge("PART_OF", article_node["key"], law_node["key"])
                if len(law_by_uid) > _GRAPH_LAW_LIMIT:
                    truncated = True
                    add_warning(f"關聯法規最多顯示 {_GRAPH_LAW_LIMIT} 個。")
                other_rows = self._run(
                    """
                    MATCH (other:Judgment)-[:CITES]->(a:Article)
                    WHERE a.article_uid IN $article_uids AND other.jid <> $jid
                    WITH other,
                         count(DISTINCT a) AS shared_count,
                         collect(DISTINCT a.article_uid) AS shared_uids
                    ORDER BY shared_count DESC, other.jdate DESC, other.jid ASC
                    LIMIT $limit
                    RETURN properties(other) AS judgment,
                           shared_count,
                           shared_uids
                    """,
                    jid=node_id,
                    article_uids=list(articles_by_uid.keys()),
                    limit=_GRAPH_JUDGMENT_LIMIT,
                )
                for row in other_rows:
                    j_props = row.get("judgment")
                    if not isinstance(j_props, dict):
                        continue
                    other_node = add_node(
                        _judgment_node(
                            j_props,
                            hop=2,
                            stats={"shared_article_count": int(row.get("shared_count") or 0)},
                        )
                    )
                    for uid in row.get("shared_uids") or []:
                        article_node = articles_by_uid.get(str(uid))
                        if article_node:
                            add_edge("CITES", other_node["key"], article_node["key"])
                if len(other_rows) >= _GRAPH_JUDGMENT_LIMIT:
                    truncated = True
                    add_warning(
                        f"共同引用條文的判決最多顯示 {_GRAPH_JUDGMENT_LIMIT} 筆代表性節點。"
                    )
            if depth >= 3 and other_rows:
                other_jids = sorted(
                    {
                        str((row.get("judgment") or {}).get("jid") or "")
                        for row in other_rows
                        if isinstance(row.get("judgment"), dict)
                    }
                    - {""}
                )
                if other_jids:
                    third_articles = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article)
                        WHERE j.jid IN $jids
                        WITH a, collect(DISTINCT j.jid) AS judgment_jids
                        WHERE NOT a.article_uid IN $existing_uids
                        MATCH (a)-[:PART_OF]->(l:Law)
                        WITH a, l, judgment_jids
                        ORDER BY size(judgment_jids) DESC, l.law_name ASC, a.article_no ASC
                        LIMIT $limit
                        RETURN properties(a) AS article,
                               properties(l) AS law,
                               judgment_jids
                        """,
                        jids=other_jids,
                        existing_uids=list(articles_by_uid.keys()),
                        limit=_GRAPH_ARTICLE_LIMIT,
                    )
                    for row in third_articles:
                        a_props = row.get("article")
                        l_props = row.get("law")
                        if not isinstance(a_props, dict):
                            continue
                        article_node = add_node(
                            _article_node(
                                a_props,
                                l_props if isinstance(l_props, dict) else {},
                                hop=3,
                                stats={
                                    "shared_with_selected_judgments": len(
                                        row.get("judgment_jids") or []
                                    )
                                },
                            )
                        )
                        for jid in row.get("judgment_jids") or []:
                            judgment_node = nodes.get(f"Judgment:{jid}")
                            if judgment_node:
                                add_edge(
                                    "CITES",
                                    judgment_node["key"],
                                    article_node["key"],
                                )
                    if len(third_articles) >= _GRAPH_ARTICLE_LIMIT:
                        truncated = True
                        add_warning(
                            f"第 3 層延伸條文最多顯示 {_GRAPH_ARTICLE_LIMIT} 條代表性節點。"
                        )
            if depth >= 4:
                hop3_articles = {
                    node["id"]: node
                    for node in nodes.values()
                    if node["kind"] == "Article" and node["hop"] == 3
                }
                if hop3_articles:
                    hop3_uids = list(hop3_articles.keys())
                    law_rows = self._run(
                        """
                        MATCH (a:Article)-[:PART_OF]->(l:Law)
                        WHERE a.article_uid IN $uids
                        RETURN properties(a) AS article, properties(l) AS law
                        """,
                        uids=hop3_uids,
                    )
                    fourth_laws: Dict[str, Dict[str, Any]] = {}
                    for row in law_rows:
                        a_props = row.get("article")
                        l_props = row.get("law")
                        if not isinstance(a_props, dict) or not isinstance(l_props, dict):
                            continue
                        article_node = hop3_articles.get(
                            str(a_props.get("article_uid") or "")
                        )
                        if not article_node:
                            continue
                        law_node_data = _law_node(l_props, hop=4)
                        if law_node_data["key"] in nodes:
                            law_node = nodes[law_node_data["key"]]
                        elif law_node_data["id"] in fourth_laws:
                            law_node = fourth_laws[law_node_data["id"]]
                        elif len(fourth_laws) >= _GRAPH_LAW_LIMIT:
                            truncated = True
                            continue
                        else:
                            law_node = add_node(law_node_data)
                            fourth_laws[law_node_data["id"]] = law_node
                        add_edge("PART_OF", article_node["key"], law_node["key"])
                    if len(fourth_laws) >= _GRAPH_LAW_LIMIT and len(law_rows) > len(
                        fourth_laws
                    ):
                        add_warning(f"第 4 層法規最多顯示 {_GRAPH_LAW_LIMIT} 個。")
                    fourth_judgments = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article)
                        WHERE a.article_uid IN $uids AND j.jid <> $jid
                        WITH j,
                             count(DISTINCT a) AS shared_count,
                             collect(DISTINCT a.article_uid) AS shared_uids
                        ORDER BY shared_count DESC, j.jdate DESC, j.jid ASC
                        LIMIT $limit
                        RETURN properties(j) AS judgment,
                               shared_count,
                               shared_uids
                        """,
                        uids=hop3_uids,
                        jid=node_id,
                        limit=_GRAPH_JUDGMENT_LIMIT,
                    )
                    for row in fourth_judgments:
                        j_props = row.get("judgment")
                        if not isinstance(j_props, dict):
                            continue
                        judgment_node = add_node(
                            _judgment_node(
                                j_props,
                                hop=4,
                                stats={
                                    "shared_article_count": int(
                                        row.get("shared_count") or 0
                                    )
                                },
                            )
                        )
                        for uid in row.get("shared_uids") or []:
                            article_node = hop3_articles.get(str(uid))
                            if article_node:
                                add_edge(
                                    "CITES",
                                    judgment_node["key"],
                                    article_node["key"],
                                )
                    if len(fourth_judgments) >= _GRAPH_JUDGMENT_LIMIT:
                        truncated = True
                        add_warning(
                            f"第 4 層引用判決最多顯示 {_GRAPH_JUDGMENT_LIMIT} 筆代表性節點。"
                        )

        else:
            rows = self._run(
                """
                MATCH (l:Law {law_uid: $uid})
                RETURN properties(l) AS law
                LIMIT 1
                """,
                uid=node_id,
            )
            if not rows:
                raise GraphQueryError(
                    "找不到指定的法規節點。",
                    status_code=404,
                    code="graph_node_not_found",
                )
            law_props = rows[0].get("law")
            if not isinstance(law_props, dict):
                law_props = {}
            center = add_node(_law_node(law_props, hop=0))
            center_key = center["key"]
            article_rows = self._run(
                """
                MATCH (j:Judgment)-[:CITES]->(a:Article)-[:PART_OF]->(l:Law {law_uid: $uid})
                WITH a, count(DISTINCT j) AS cited_count
                ORDER BY cited_count DESC, a.article_no ASC
                LIMIT $limit
                RETURN properties(a) AS article, cited_count
                """,
                uid=node_id,
                limit=_GRAPH_ARTICLE_LIMIT,
            )
            articles_by_uid: Dict[str, Dict[str, Any]] = {}
            for row in article_rows:
                a_props = row.get("article")
                if not isinstance(a_props, dict):
                    continue
                article_node = add_node(
                    _article_node(
                        a_props,
                        law_props,
                        hop=1,
                        stats={"cited_judgment_count": int(row.get("cited_count") or 0)},
                    )
                )
                articles_by_uid[article_node["id"]] = article_node
                add_edge("PART_OF", article_node["key"], center_key)
            if not articles_by_uid:
                add_warning("目前展示子集沒有判決引用此法規的條文。")
            elif len(article_rows) >= _GRAPH_ARTICLE_LIMIT:
                truncated = True
                add_warning(
                    f"僅顯示目前展示子集內引用最活躍的前 {_GRAPH_ARTICLE_LIMIT} 條條文。"
                )
            judgment_rows: List[Dict[str, Any]] = []
            if depth >= 2 and articles_by_uid:
                judgment_rows = self._run(
                    """
                    MATCH (j:Judgment)-[:CITES]->(a:Article)
                    WHERE a.article_uid IN $article_uids
                    WITH j, collect(DISTINCT a.article_uid) AS cited_uids
                    ORDER BY j.jdate DESC, j.jid ASC
                    LIMIT $limit
                    RETURN properties(j) AS judgment, cited_uids
                    """,
                    article_uids=list(articles_by_uid.keys()),
                    limit=_GRAPH_JUDGMENT_LIMIT,
                )
                for row in judgment_rows:
                    j_props = row.get("judgment")
                    if not isinstance(j_props, dict):
                        continue
                    judgment_node = add_node(_judgment_node(j_props, hop=2))
                    for uid in row.get("cited_uids") or []:
                        article_node = articles_by_uid.get(str(uid))
                        if article_node:
                            add_edge("CITES", judgment_node["key"], article_node["key"])
                if len(judgment_rows) >= _GRAPH_JUDGMENT_LIMIT:
                    truncated = True
                    add_warning(
                        f"引用判決最多顯示 {_GRAPH_JUDGMENT_LIMIT} 筆代表性節點。"
                    )
            if depth >= 3 and judgment_rows:
                judgment_jids = sorted(
                    {
                        str((row.get("judgment") or {}).get("jid") or "")
                        for row in judgment_rows
                        if isinstance(row.get("judgment"), dict)
                    }
                    - {""}
                )
                if judgment_jids:
                    third_articles = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article)
                        WHERE j.jid IN $jids
                        WITH a, collect(DISTINCT j.jid) AS judgment_jids
                        WHERE NOT a.article_uid IN $existing_uids
                        MATCH (a)-[:PART_OF]->(l:Law)
                        WITH a, l, judgment_jids
                        ORDER BY size(judgment_jids) DESC, l.law_name ASC, a.article_no ASC
                        LIMIT $limit
                        RETURN properties(a) AS article,
                               properties(l) AS law,
                               judgment_jids
                        """,
                        jids=judgment_jids,
                        existing_uids=list(articles_by_uid.keys()),
                        limit=_GRAPH_ARTICLE_LIMIT,
                    )
                    for row in third_articles:
                        a_props = row.get("article")
                        l_props = row.get("law")
                        if not isinstance(a_props, dict):
                            continue
                        article_node = add_node(
                            _article_node(
                                a_props,
                                l_props if isinstance(l_props, dict) else {},
                                hop=3,
                                stats={
                                    "shared_with_selected_judgments": len(
                                        row.get("judgment_jids") or []
                                    )
                                },
                            )
                        )
                        for jid in row.get("judgment_jids") or []:
                            judgment_node = nodes.get(f"Judgment:{jid}")
                            if judgment_node:
                                add_edge(
                                    "CITES",
                                    judgment_node["key"],
                                    article_node["key"],
                                )
                    if len(third_articles) >= _GRAPH_ARTICLE_LIMIT:
                        truncated = True
                        add_warning(
                            f"第 3 層延伸條文最多顯示 {_GRAPH_ARTICLE_LIMIT} 條代表性節點。"
                        )
            if depth >= 4:
                hop3_articles = {
                    node["id"]: node
                    for node in nodes.values()
                    if node["kind"] == "Article" and node["hop"] == 3
                }
                if hop3_articles:
                    fourth_judgments = self._run(
                        """
                        MATCH (j:Judgment)-[:CITES]->(a:Article)
                        WHERE a.article_uid IN $uids
                        WITH j, collect(DISTINCT a.article_uid) AS cited_uids
                        ORDER BY j.jdate DESC, j.jid ASC
                        LIMIT $limit
                        RETURN properties(j) AS judgment, cited_uids
                        """,
                        uids=list(hop3_articles.keys()),
                        limit=_GRAPH_JUDGMENT_LIMIT,
                    )
                    for row in fourth_judgments:
                        j_props = row.get("judgment")
                        if not isinstance(j_props, dict):
                            continue
                        judgment_node = add_node(_judgment_node(j_props, hop=4))
                        for uid in row.get("cited_uids") or []:
                            article_node = hop3_articles.get(str(uid))
                            if article_node:
                                add_edge(
                                    "CITES",
                                    judgment_node["key"],
                                    article_node["key"],
                                )
                    if len(fourth_judgments) >= _GRAPH_JUDGMENT_LIMIT:
                        truncated = True
                        add_warning(
                            f"第 4 層引用判決最多顯示 {_GRAPH_JUDGMENT_LIMIT} 筆代表性節點。"
                        )

        degree = Counter()
        for edge in edges.values():
            degree[edge["source"]] += 1
            degree[edge["target"]] += 1
        for node in nodes.values():
            node["degree"] = int(degree.get(node["key"], 0))
        by_kind = Counter(node["kind"] for node in nodes.values())
        return {
            "profile": self.profile,
            "center": nodes[center_key],
            "center_key": center_key,
            "depth": depth,
            "nodes": list(nodes.values()),
            "edges": list(edges.values()),
            "counts": {
                "nodes": len(nodes),
                "edges": len(edges),
                "by_kind": {
                    node_kind: int(by_kind.get(node_kind, 0))
                    for node_kind in ("Law", "Article", "Judgment")
                },
                "truncated": truncated,
                "limits": limits,
            },
            "semantic_note": GRAPH_CITES_SEMANTIC_NOTE,
            "warnings": warnings,
        }


__all__ = [
    "GRAPH_CITES_SEMANTIC_NOTE",
    "GraphQueryError",
    "GraphQueryService",
    "Neo4jConnectionConfig",
    "neo4j_connection_config",
    "normalize_article_query",
]
