"""Hard License Gate: enforces full_text vs link_only rules before storage."""

from dataclasses import dataclass
import re

PERMISSIVE_FULL_TEXT_LICENSES = {
    "CC0-1.0",
    "PUBLIC-DOMAIN",
    "PDDL-1.0",
    "CC-BY-3.0",
    "CC-BY-4.0",
    "CC-BY-SA-3.0",
    "CC-BY-SA-4.0",
    "MIT",
    "APACHE-2.0",
    "BSD-2-CLAUSE",
    "BSD-3-CLAUSE",
    "BSD",
    "ISC",
    "ZLIB",
}

SHARE_ALIKE_LICENSES = {"CC-BY-SA-3.0", "CC-BY-SA-4.0"}

_ALIASES = {
    "cc0": "CC0-1.0",
    "cc0-1.0": "CC0-1.0",
    "public domain": "PUBLIC-DOMAIN",
    "public-domain": "PUBLIC-DOMAIN",
    "pd": "PUBLIC-DOMAIN",
    "cc-by": "CC-BY-4.0",
    "cc by": "CC-BY-4.0",
    "cc-by-4.0": "CC-BY-4.0",
    "cc-by-3.0": "CC-BY-3.0",
    "cc-by-sa": "CC-BY-SA-4.0",
    "cc by-sa": "CC-BY-SA-4.0",
    "cc-by-sa-4.0": "CC-BY-SA-4.0",
    "cc-by-sa-3.0": "CC-BY-SA-3.0",
    "mit": "MIT",
    "apache-2.0": "APACHE-2.0",
    "apache 2.0": "APACHE-2.0",
    "bsd-3-clause": "BSD-3-CLAUSE",
    "bsd-2-clause": "BSD-2-CLAUSE",
    "bsd": "BSD",
    "isc": "ISC",
}


@dataclass(frozen=True)
class LicenseDecision:
    normalized_license: str
    allow_full_text: bool
    ingest_mode: str  # 'full_text' | 'link_only'
    requires_share_alike: bool
    attribution_text: str


def normalize_license(raw_license: str | None) -> str:
    if not raw_license:
        return "UNKNOWN"
    cleaned = re.sub(r"\s+", " ", raw_license.strip()).lower()
    if cleaned in _ALIASES:
        return _ALIASES[cleaned]
    upper = raw_license.strip().upper()
    if upper in PERMISSIVE_FULL_TEXT_LICENSES:
        return upper
    return upper or "UNKNOWN"


def evaluate_license(
    raw_license: str | None,
    source_name: str,
    source_url: str,
    author: str | None = None,
    allow_full_text_override: bool | None = None,
) -> LicenseDecision:
    """
    Hard gate: only permit full_text ingestion when license is CC0, public domain,
    CC BY, CC BY-SA, or MIT/Apache/BSD (for code/docs). Anything else or unknown
    becomes link_only.
    """
    norm = normalize_license(raw_license)
    allowed = norm in PERMISSIVE_FULL_TEXT_LICENSES
    if allow_full_text_override is False:
        allowed = False

    requires_sa = norm in SHARE_ALIKE_LICENSES
    credit_owner = f"{author} via {source_name}" if author else source_name

    if norm in SHARE_ALIKE_LICENSES:
        attr = (
            f"Adapted from {credit_owner} ({source_url}), licensed under {norm}. "
            "Share-Alike: derivative text is shared under the same CC BY-SA license."
        )
    elif allowed:
        attr = f"Source: {credit_owner} ({source_url}) · License: {norm}."
    else:
        attr = (
            f"Link-only reference to {credit_owner} ({source_url}) · "
            f"License: {norm} (original summary written in-house)."
        )

    return LicenseDecision(
        normalized_license=norm,
        allow_full_text=allowed,
        ingest_mode="full_text" if allowed else "link_only",
        requires_share_alike=requires_sa,
        attribution_text=attr,
    )
