"""Exact SHA-256 and near-duplicate 64-bit SimHash deduplication."""

import hashlib
import re
import sqlite3


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s]", " ", text.lower())).strip()


def content_sha256(text: str) -> str:
    return hashlib.sha256(normalize_text(text).encode("utf-8")).hexdigest()


def compute_simhash(text: str) -> str:
    tokens = normalize_text(text).split()
    if not tokens:
        return "0" * 16
    bits = [0] * 64
    for tok in tokens:
        h = int(hashlib.blake2b(tok.encode("utf-8"), digest_size=8).hexdigest(), 16)
        for i in range(64):
            if (h >> i) & 1:
                bits[i] += 1
            else:
                bits[i] -= 1
    fp = 0
    for i, val in enumerate(bits):
        if val > 0:
            fp |= 1 << i
    return f"{fp:016x}"


def hamming_distance(hex_a: str, hex_b: str) -> int:
    return (int(hex_a, 16) ^ int(hex_b, 16)).bit_count()


def find_duplicate(
    conn: sqlite3.Connection,
    item_id: str,
    c_hash: str,
    s_hash: str,
    max_hamming: int = 3,
) -> str | None:
    """Return existing duplicate ID if exact or near-duplicate exists for a different item."""
    exact = conn.execute(
        "SELECT id FROM knowledge_items WHERE content_hash = ? AND id != ? AND review_status != 'removed'",
        (c_hash, item_id),
    ).fetchone()
    if exact:
        return exact[0]

    rows = conn.execute(
        "SELECT id, simhash FROM knowledge_items WHERE id != ? AND review_status != 'removed'",
        (item_id,),
    ).fetchall()
    for existing_id, existing_sim in rows:
        if hamming_distance(s_hash, existing_sim) <= max_hamming:
            return existing_id
    return None
