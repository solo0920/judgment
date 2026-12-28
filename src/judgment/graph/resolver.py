from __future__ import annotations

import re
import unicodedata
from collections import defaultdict
from dataclasses import dataclass
from typing import Any, Dict, Iterable, List, Optional, Sequence, Tuple

from ..judgment_citations import article_match_key


def normalize_law_name(value: str) -> str:
    text = unicodedata.normalize("NFKC", str(value or ""))
    return re.sub(r"\s+", "", text).strip()


def candidate_law_key(source_type: str, law_key: str) -> str:
    return f"{source_type}:{law_key}"


@dataclass(frozen=True)
class ResolvedCitation:
    resolved: bool
    law: Optional[Dict[str, Any]] = None
    article: Optional[Dict[str, Any]] = None
    reason: str = ""
    candidate_law_keys: Tuple[str, ...] = ()
    raw_law_name: str = ""
    raw_article_no: str = ""
    citation_text: str = ""


class CitationResolver:
    """Resolve parser-produced citations against a current law/article snapshot."""

    def __init__(
        self,
        laws: Sequence[Dict[str, Any]],
        articles: Sequence[Dict[str, Any]],
    ) -> None:
        self.laws_by_name: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self.laws_by_uid: Dict[str, Dict[str, Any]] = {}
        self.articles_by_key: Dict[Tuple[str, str, str], List[Dict[str, Any]]] = defaultdict(list)
        self.articles_by_uid: Dict[str, Dict[str, Any]] = {}
        for law in laws:
            item = dict(law)
            name = normalize_law_name(
                str(item.get("law_name") or item.get("name") or "")
            )
            item["_normalized_name"] = name
            self.laws_by_name[name].append(item)
            if item.get("law_uid"):
                self.laws_by_uid[str(item["law_uid"])] = item
        for article in articles:
            item = dict(article)
            law = self.laws_by_uid.get(str(item.get("law_uid") or ""))
            if law is None:
                continue
            key = (
                str(item.get("source_type") or law.get("source_type") or ""),
                str(item.get("law_key") or law.get("law_key") or ""),
                str(item.get("article_match_key") or article_match_key(str(item.get("article_no") or ""))),
            )
            item["_resolved_law"] = law
            item["article_match_key"] = key[2]
            item.setdefault("source_type", key[0])
            item.setdefault("law_key", key[1])
            item.setdefault("article_uid", str(item.get("article_uid") or ""))
            item.setdefault("law_uid", str(law.get("law_uid") or ""))
            self.articles_by_key[key].append(item)
            if item.get("article_uid"):
                self.articles_by_uid[str(item["article_uid"])] = item

    def resolve(self, citation: Any) -> ResolvedCitation:
        if not isinstance(citation, dict):
            return ResolvedCitation(
                resolved=False,
                reason="malformed_citation",
                citation_text=str(citation or ""),
            )
        raw_law_name = str(citation.get("law_name") or "").strip()
        raw_article_no = str(citation.get("article_no") or "").strip()
        citation_text = str(citation.get("text") or citation.get("source_text") or "").strip()
        if not raw_law_name:
            return ResolvedCitation(
                resolved=False,
                reason="malformed_citation",
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
            )
        if not raw_article_no:
            return ResolvedCitation(
                resolved=False,
                reason="non_article_heading",
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
            )
        normalized_name = normalize_law_name(raw_law_name)
        law_matches = self.laws_by_name.get(normalized_name) or []
        candidates = tuple(
            sorted(
                candidate_law_key(
                    str(item.get("source_type") or ""),
                    str(item.get("law_key") or ""),
                )
                for item in law_matches
            )
        )
        if not law_matches:
            return ResolvedCitation(
                resolved=False,
                reason="law_not_found",
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
                candidate_law_keys=candidates,
            )
        if len(law_matches) > 1:
            return ResolvedCitation(
                resolved=False,
                reason="law_ambiguous",
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
                candidate_law_keys=candidates,
            )
        law = law_matches[0]
        normalized_article = article_match_key(raw_article_no)
        if not normalized_article:
            return ResolvedCitation(
                resolved=False,
                reason="non_article_heading",
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
                candidate_law_keys=candidates,
            )
        key = (
            str(law.get("source_type") or ""),
            str(law.get("law_key") or ""),
            normalized_article,
        )
        article_matches = self.articles_by_key.get(key) or []
        if not article_matches:
            return ResolvedCitation(
                resolved=False,
                reason="article_not_found",
                law=law,
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
                candidate_law_keys=candidates,
            )
        if len(article_matches) > 1:
            return ResolvedCitation(
                resolved=False,
                reason="article_ambiguous",
                law=law,
                raw_law_name=raw_law_name,
                raw_article_no=raw_article_no,
                citation_text=citation_text,
                candidate_law_keys=candidates,
            )
        return ResolvedCitation(
            resolved=True,
            law=law,
            article=article_matches[0],
            raw_law_name=raw_law_name,
            raw_article_no=raw_article_no,
            citation_text=citation_text,
            candidate_law_keys=candidates,
        )


def build_resolver(laws: Iterable[Dict[str, Any]], articles: Iterable[Dict[str, Any]]) -> CitationResolver:
    return CitationResolver(list(laws), list(articles))


__all__ = [
    "CitationResolver",
    "ResolvedCitation",
    "build_resolver",
    "candidate_law_key",
    "normalize_law_name",
]
