import type { RepositoryEvidence } from "./analysis";

/** Character budgets are conservative size controls, not exact token estimates. */
export const ANALYSIS_DOCUMENT_BUDGETS = [8000, 4000, 2000] as const;
export const ANALYSIS_OUTPUT_TOKENS = 2048;

/** Keep contiguous source prefixes so every accepted quote remains verifiable. */
export function compactEvidence(repo: RepositoryEvidence, budget: number): RepositoryEvidence {
  const sources = repo.documents.filter((doc) => doc.text.trim());
  let remaining = budget;
  const documents = sources.map((doc, index) => {
    const allowance = Math.floor(remaining / (sources.length - index));
    const text = doc.text.slice(0, allowance);
    remaining -= text.length;
    return { ...doc, text };
  }).filter((doc) => doc.text.trim());
  const readme = documents.find((doc) => /(^|\/)readme(?:\.[^/]*)?$/i.test(doc.path))?.text ?? "";
  return { ...repo, description: repo.description.slice(0, 500), readme, commits: repo.commits.slice(0, 30), documents };
}