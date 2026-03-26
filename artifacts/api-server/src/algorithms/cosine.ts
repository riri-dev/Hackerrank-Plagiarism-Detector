import { tokenize } from "./winnowing.js";

export function buildTFVector(tokens: string[]): Map<string, number> {
  const freq = new Map<string, number>();
  for (const token of tokens) {
    freq.set(token, (freq.get(token) ?? 0) + 1);
  }
  return freq;
}

export function cosineSimilarity(code1: string, code2: string): number {
  const tokens1 = tokenize(code1);
  const tokens2 = tokenize(code2);

  if (tokens1.length === 0 || tokens2.length === 0) return 0;

  const vec1 = buildTFVector(tokens1);
  const vec2 = buildTFVector(tokens2);

  const allTokens = new Set([...vec1.keys(), ...vec2.keys()]);
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  for (const token of allTokens) {
    const v1 = vec1.get(token) ?? 0;
    const v2 = vec2.get(token) ?? 0;
    dotProduct += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  }

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}
