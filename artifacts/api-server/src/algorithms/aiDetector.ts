export interface AIDetectionResult {
  confidence: number;
  suspectedTool: string;
  flags: string[];
}

export function detectAI(code: string): AIDetectionResult {
  const flags: string[] = [];
  let score = 0;

  const lines = code.split("\n");
  const nonEmpty = lines.filter(l => l.trim().length > 0);

  if (nonEmpty.length === 0) return { confidence: 0, suspectedTool: "None", flags: [] };

  const avgLineLen = nonEmpty.reduce((sum, l) => sum + l.length, 0) / nonEmpty.length;
  if (avgLineLen > 60) {
    flags.push("Unusually long average line length");
    score += 0.15;
  }

  const commentLines = lines.filter(l => l.trim().startsWith("//") || l.trim().startsWith("#") || l.trim().startsWith("*")).length;
  const commentRatio = commentLines / Math.max(lines.length, 1);
  if (commentRatio > 0.3) {
    flags.push("High comment density");
    score += 0.2;
  }

  const aiKeywords = [
    "optimal", "efficient", "time complexity", "space complexity",
    "edge case", "boundary", "modular", "comprehensive",
    "straightforward", "essentially", "utilize", "implement"
  ];
  const codeLower = code.toLowerCase();
  let kwMatches = 0;
  for (const kw of aiKeywords) {
    if (codeLower.includes(kw)) kwMatches++;
  }
  if (kwMatches >= 3) {
    flags.push(`AI vocabulary detected (${kwMatches} keywords)`);
    score += Math.min(kwMatches * 0.06, 0.3);
  }

  const functionMatches = code.match(/def |function |const \w+ = \(/g) || [];
  const avgFnLen = nonEmpty.length / Math.max(functionMatches.length, 1);
  if (avgFnLen < 8 && functionMatches.length > 2) {
    flags.push("Short, modular function decomposition");
    score += 0.15;
  }

  const hasDocstring = code.includes('"""') || code.includes("'''") || code.match(/\/\*\*/);
  if (hasDocstring) {
    flags.push("Docstring present (unusual for contest)");
    score += 0.1;
  }

  const hasTypeAnnotations = code.match(/:\s*(int|float|str|bool|list|dict|Any|Optional)\s*(->|\))/g);
  if (hasTypeAnnotations && hasTypeAnnotations.length > 2) {
    flags.push("Extensive type annotations");
    score += 0.1;
  }

  const confidence = Math.min(score, 1.0);
  let suspectedTool = "None";
  if (confidence > 0.7) suspectedTool = "ChatGPT / Copilot";
  else if (confidence > 0.4) suspectedTool = "Possible AI";

  return { confidence: Math.round(confidence * 100) / 100, suspectedTool, flags };
}
