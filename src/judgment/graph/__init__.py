"""Citation graph ontology, resolver, importer and query helpers."""

from .ontology import (
    OntologyError,
    article_uid,
    law_uid,
    load_ontology,
    merge_uid,
    profile_isolation,
)
from .resolver import CitationResolver, ResolvedCitation, normalize_law_name

__all__ = [
    "CitationResolver",
    "OntologyError",
    "ResolvedCitation",
    "article_uid",
    "law_uid",
    "load_ontology",
    "merge_uid",
    "normalize_law_name",
    "profile_isolation",
]
