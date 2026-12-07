/**
 * In-browser FNV-1a signed-hashing embedding & cosine similarity.
 * Mirrors ingest/core/tagger_embed.py (`embed_text`) identically.
 */

const FNV_OFFSET = BigInt("0xcbf29ce484222325");
const FNV_PRIME = BigInt("0x100000001b3");
const MASK_64 = BigInt("0xffffffffffffffff");

function fnv1a64(s: string): bigint {
  const bytes = new TextEncoder().encode(s);
  let h = FNV_OFFSET;
  for (let i = 0; i < bytes.length; i++) {
    h ^= BigInt(bytes[i]);
    h = (h * FNV_PRIME) & MASK_64;
  }
  return h;
}

export function embedQuery(text: string, dims = 64): number[] {
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const vec = new Array<number>(dims).fill(0);
  if (tokens.length === 0) return vec;

  const features = [...tokens];
  for (let i = 0; i < tokens.length - 1; i++) {
    features.push(`${tokens[i]}_${tokens[i + 1]}`);
  }

  for (const feat of features) {
    const h = fnv1a64(feat);
    const idx = Number(h % BigInt(dims));
    const sign = ((h >> BigInt(8)) & BigInt(1)) === BigInt(0) ? 1 : -1;
    vec[idx] += sign;
  }

  let normSq = 0;
  for (let i = 0; i < dims; i++) normSq += vec[i] * vec[i];
  const norm = Math.sqrt(normSq);
  if (norm > 0) {
    for (let i = 0; i < dims; i++) vec[i] /= norm;
  }
  return vec;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < len; i++) dot += a[i] * b[i];
  return dot;
}
