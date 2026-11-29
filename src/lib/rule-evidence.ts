import { parse } from "chrono-node";
import type { RepositoryEvidence } from "./analysis";
import type { EventContext, EventRule, RuleCheck } from "./api";

export interface RuleEvidenceDraft { ruleId: string; label: string; sourcePath: string; quote: string }

/** Evidence checks never execute code, establish external eligibility, or make judge decisions. */
export function checkEventRule(rule: EventRule, event: EventContext, repo?: RepositoryEvidence, drafts: RuleEvidenceDraft[] = []): RuleCheck {
  const check: RuleCheck = { id: rule.id, label: rule.label, result: "warn", reason: "Not verified — this requirement needs judge review and external evidence.", evidenceUrl: event.url };
  if (!repo) return { ...check, reason: "This report has no stored repository evidence for rule checks. Analyze the project again; judge review is still required." };
  const text = `${rule.label} ${rule.quote ?? ""}`;
  // These requirements cannot be proven by README statements or source mentions.
  const external = /submit|submission|deadline|midnight|account|one entry|per developer|social|share|post|terms|winner|announc|runs? successfully|must run|deployed|deployment/i.test(text);
  const draft = drafts.find((d) => d.ruleId === rule.id && d.label === rule.label);
  const source = draft && repo.documents.find((d) => d.path === draft.sourcePath && d.text.includes(draft.quote));
  if (source && draft) {
    check.reason = `Repository reference in ${source.path}: “${draft.quote}”\nThis supports review only; it does not verify runtime, submission or eligibility.`;
    check.evidenceUrl = source.url;
  }
  if (external && !/\bsprites?\b|connector/i.test(text)) return check;

  if (!external && /^(?:repository (?:is|must be) public|(?:use|provide|have|make) (?:a )?public (?:repository|repo)|(?:provide|include|have) (?:a )?readme|readme (?:available|required))\.?$/i.test(rule.label.trim())) {
    const readmeRule = /readme/i.test(text);
    const supported = !readmeRule || Boolean(repo.readme);
    return { ...check, result: supported ? "pass" : "warn", reason: supported ? (readmeRule ? "GitHub returned readable README content. This verifies availability only, not its accuracy." : "GitHub verified that this repository is public. Other eligibility requirements remain separate.") : "No readable README was retrieved; missing material is not proof of failure.", evidenceUrl: readmeRule ? `${repo.url}#readme` : repo.url };
  }

  if (/build|built|develop|commit|hacksgiving week|run from/i.test(text) && !/sprite|connector/i.test(text)) {
    // Never infer a year from today's date or participant-controlled repository text.
    const activeRules = event.rules.filter((r) => r.enabled);
    const years = [...new Set((`${event.summary ?? ""} ${activeRules.map((r) => `${r.label} ${r.quote ?? ""}`).join(" ")}`).match(/\b20\d{2}\b/g) ?? [])];
    if (years.length !== 1) return { ...check, reason: "The event's year is missing or ambiguous. Confirm explicit event dates before comparing commit activity." };
    const year = Number(years[0]);
    const reference = new Date(Date.UTC(year, 0, 1));
    const candidates = [rule.quote ?? "", rule.label, ...activeRules.filter((r) => /run from|between|build|built|develop/i.test(r.label)).map((r) => r.quote || r.label)];
    const range = candidates.flatMap((candidate) => parse(candidate, reference)).find((date) => date.end && date.start.isCertain("month") && date.start.isCertain("day") && date.end.isCertain("month") && date.end.isCertain("day"));
    const end = range?.end;
    if (!range || !end) return { ...check, reason: "No explicit build-date range could be read from the event rules. Judge review required." };
    const startYear = range.start.isCertain("year") ? range.start.get("year") ?? year : year;
    const endYear = end.isCertain("year") ? end.get("year") ?? year : year;
    const startTime = Date.UTC(startYear, (range.start.get("month") ?? 1) - 1, range.start.get("day") ?? 1);
    const endTime = Date.UTC(endYear, (end.get("month") ?? 1) - 1, (end.get("day") ?? 1) + 1);
    if (endTime <= startTime) return { ...check, reason: "The event date range is ambiguous. Confirm its dates before checking commit activity." };
    const matches = repo.commits.filter((date) => { const time = Date.parse(date); return Number.isFinite(time) && time >= startTime && time < endTime; });
    return { ...check, reason: `${matches.length} fetched commit date(s) within ${new Date(startTime).toISOString().slice(0, 10)}–${new Date(endTime - 1).toISOString().slice(0, 10)} (UTC calendar days).${matches[0] ? ` Example: ${matches[0]}.` : ""}${repo.commitsTruncated ? " Commit history is incomplete." : ""}\nCommit activity is supporting evidence only: it does not prove when the whole project was built or submitted. Boundary time zones require judge review.`, evidenceUrl: `${repo.url}/commits` };
  }

  if (!source && /\bsprites?\b|connector/i.test(text)) {
    const needles = [/\bsprites?\b/i.test(text) ? /api\.sprites\.dev|sprites\.app|@[^\s"']*sprites|\bsprite\s+(?:exec|create|url|console)/i : null, /connector/i.test(text) ? /gateway\/|connector|mcp/i : null].filter((r): r is RegExp => r !== null);
    const refs = needles.map((needle) => {
      const doc = repo.documents.find((d) => needle.test(d.text));
      const line = doc?.text.split("\n").find((line) => needle.test(line));
      return doc && line ? { doc, line: line.trim().slice(0, 240) } : null;
    });
    const found = refs.filter((r) => r !== null);
    const first = found[0];
    if (first) return { ...check, reason: `${found.map((r) => `${r.doc.path}: “${r.line}”`).join("\n")}\nSource references found for ${found.length}/${needles.length} requested integrations. Mentions are not proof of deployment or actual connector use; judge review required.`, evidenceUrl: first.doc.url };
    return { ...check, reason: "No Sprites/connector reference was found in the fetched source sample. The sample is limited; this is not proof of noncompliance. Judge review required." };
  }
  return check;
}