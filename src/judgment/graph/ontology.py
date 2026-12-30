from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional

PROJECT_ROOT = Path(__file__).resolve().parents[3]
DEFAULT_ONTOLOGY_PATH = (
    PROJECT_ROOT
    / "specs"
    / "015-citation-graph"
    / "contracts"
    / "ontology.json"
)
PROFILE_ISOLATION = {
    "quality_sample_v1": {
        "container_service": "judgment-neo4j-quality",
        "volume": "judgment_neo4j_quality",
        "bolt_endpoint": "127.0.0.1:7688",
    },
    "demo_securities_v1": {
        "container_service": "judgment-neo4j-demo",
        "volume": "judgment_neo4j_demo",
        "bolt_endpoint": "127.0.0.1:7687",
    },
}
VALID_CLASSES = ("Law", "Article", "Judgment")
VALID_RELATIONSHIPS = ("PART_OF", "CITES")
VALID_UNRESOLVED = frozenset(
    {
        "malformed_citation",
        "law_not_found",
        "law_ambiguous",
        "article_not_found",
        "non_article_heading",
        "article_ambiguous",
        "judgment_not_current",
        "source_missing",
    }
)


class OntologyError(ValueError):
    """Raised when the ontology contract is missing or inconsistent."""


def ontology_path(path: Optional[Path] = None) -> Path:
    return Path(path) if path is not None else DEFAULT_ONTOLOGY_PATH


def load_ontology(path: Optional[Path] = None) -> Dict[str, Any]:
    source = ontology_path(path)
    try:
        data = json.loads(source.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise OntologyError(f"找不到 ontology 契約：{source}") from exc
    except (OSError, json.JSONDecodeError) as exc:
        raise OntologyError(f"無法解析 ontology 契約：{source}: {exc}") from exc
    validate_ontology(data)
    return data


def validate_ontology(data: Dict[str, Any]) -> None:
    if not isinstance(data, dict):
        raise OntologyError("ontology 必須是 JSON object")
    classes = {item.get("name"): item for item in data.get("classes") or []}
    if set(classes) != set(VALID_CLASSES):
        raise OntologyError(
            f"ontology classes 不符：{sorted(classes)} != {list(VALID_CLASSES)}"
        )
    expected_keys = {
        "Law": ["source_type", "law_key"],
        "Article": ["source_type", "law_key", "article_match_key"],
        "Judgment": ["jid"],
    }
    for name, expected in expected_keys.items():
        if list(classes[name].get("unique_key") or []) != expected:
            raise OntologyError(f"{name} unique_key 不符：{classes[name].get('unique_key')}")
    relations = {item.get("type"): item for item in data.get("relationships") or []}
    if set(relations) != set(VALID_RELATIONSHIPS):
        raise OntologyError(
            f"ontology relationships 不符：{sorted(relations)} != {list(VALID_RELATIONSHIPS)}"
        )
    expected_rel_keys = {
        "PART_OF": ["article_uid", "law_uid"],
        "CITES": ["jid", "article_uid"],
    }
    for name, expected in expected_rel_keys.items():
        if list(relations[name].get("unique_key") or []) != expected:
            raise OntologyError(
                f"{name} unique_key 不符：{relations[name].get('unique_key')}"
            )
    for class_item in classes.values():
        if "citation_count" in (class_item.get("properties") or {}):
            raise OntologyError(f"{class_item.get('name')} 不得有 citation_count 屬性")
    for relation in relations.values():
        if "citation_count" in (relation.get("properties") or {}):
            raise OntologyError(f"{relation.get('type')} 不得有 citation_count 屬性")
    reasons = {
        item.get("code")
        for item in (data.get("resolution") or {}).get("unresolved_reasons") or []
    }
    if reasons != set(VALID_UNRESOLVED):
        raise OntologyError(f"unresolved reasons 不符：{sorted(reasons)}")
    profiles = data.get("projection_profiles") or {}
    if set(profiles) != set(PROFILE_ISOLATION):
        raise OntologyError(f"profiles 不符：{sorted(profiles)}")
    for profile, expected in PROFILE_ISOLATION.items():
        isolation = profiles[profile].get("neo4j_isolation") or {}
        for key in ("container_service", "volume", "bolt_endpoint"):
            if str(isolation.get(key) or "") != expected[key]:
                raise OntologyError(
                    f"{profile} isolation.{key} 不符契約：{isolation.get(key)}"
                )
    if (
        profiles["quality_sample_v1"]["neo4j_isolation"].get("served_by_graph_api")
        is not False
        or profiles["demo_securities_v1"]["neo4j_isolation"].get("served_by_graph_api")
        is not True
    ):
        raise OntologyError("profile served_by_graph_api 隔離設定不符")


def profile_isolation(profile: str) -> Dict[str, Any]:
    if profile not in PROFILE_ISOLATION:
        raise OntologyError(f"不支援的 profile：{profile}")
    data = load_ontology()
    return dict(data["projection_profiles"][profile]["neo4j_isolation"])


def merge_uid(kind: str, *parts: Any) -> str:
    """Return a deterministic stable UID for a graph entity."""

    normalized = [str(kind)]
    normalized.extend(str(part if part is not None else "") for part in parts)
    payload = json.dumps(normalized, ensure_ascii=False, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def law_uid(source_type: str, law_key: str) -> str:
    return merge_uid("Law", source_type, law_key)


def article_uid(source_type: str, law_key: str, article_match_key: str) -> str:
    return merge_uid("Article", source_type, law_key, article_match_key)


def citation_texts_for_items(texts: Iterable[Any]) -> List[str]:
    return sorted({str(item).strip() for item in texts if str(item or "").strip()})


__all__ = [
    "DEFAULT_ONTOLOGY_PATH",
    "OntologyError",
    "PROFILE_ISOLATION",
    "VALID_CLASSES",
    "VALID_RELATIONSHIPS",
    "VALID_UNRESOLVED",
    "article_uid",
    "citation_texts_for_items",
    "law_uid",
    "load_ontology",
    "merge_uid",
    "ontology_path",
    "profile_isolation",
    "validate_ontology",
]
