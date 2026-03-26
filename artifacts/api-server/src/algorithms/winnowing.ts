export function tokenize(code: string): string[] {
  const cleaned = code
    .replace(/\/\/[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/#[^\n]*/g, "")
    .replace(/"""[\s\S]*?"""/g, "STRING")
    .replace(/'[^']*'/g, "STRING")
    .replace(/"[^"]*"/g, "STRING")
    .replace(/\b\d+(\.\d+)?\b/g, "NUM")
    .replace(/\b(int|float|double|char|bool|void|string|var|let|const)\b/g, "TYPE")
    .replace(/\b(if|else|for|while|do|switch|case|break|continue|return)\b/g, "CTRL")
    .replace(/\b(def|function|class|import|from|include|using|namespace)\b/g, "STRUCT")
    .replace(/\s+/g, " ")
    .trim();
  
  return cleaned.toLowerCase().split(/\s+/).filter(t => t.length > 0);
}

export function computeKgrams(tokens: string[], k: number): string[] {
  const kgrams: string[] = [];
  for (let i = 0; i <= tokens.length - k; i++) {
    kgrams.push(tokens.slice(i, i + k).join(" "));
  }
  return kgrams;
}

export function hashKgrams(kgrams: string[]): number[] {
  return kgrams.map(kg => {
    let hash = 0;
    for (let i = 0; i < kg.length; i++) {
      const c = kg.charCodeAt(i);
      hash = (Math.imul(31, hash) + c) | 0;
    }
    return Math.abs(hash);
  });
}

export function selectMinimumHashes(hashes: number[], windowSize: number): Set<number> {
  const fingerprints = new Set<number>();
  for (let i = 0; i <= hashes.length - windowSize; i++) {
    const window = hashes.slice(i, i + windowSize);
    fingerprints.add(Math.min(...window));
  }
  return fingerprints;
}

export function winnowingSimilarity(code1: string, code2: string, k = 5, windowSize = 4): number {
  const tokens1 = tokenize(code1);
  const tokens2 = tokenize(code2);

  if (tokens1.length < k || tokens2.length < k) return 0;

  const kgrams1 = computeKgrams(tokens1, k);
  const kgrams2 = computeKgrams(tokens2, k);
  const hashes1 = hashKgrams(kgrams1);
  const hashes2 = hashKgrams(kgrams2);

  const fingerprints1 = selectMinimumHashes(hashes1, windowSize);
  const fingerprints2 = selectMinimumHashes(hashes2, windowSize);

  if (fingerprints1.size === 0 || fingerprints2.size === 0) return 0;

  let intersection = 0;
  for (const h of fingerprints1) {
    if (fingerprints2.has(h)) intersection++;
  }

  const union = fingerprints1.size + fingerprints2.size - intersection;
  return union > 0 ? intersection / union : 0;
}
