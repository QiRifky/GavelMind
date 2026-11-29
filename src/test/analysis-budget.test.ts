import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { compactEvidence } from "@/lib/analysis-budget";
import { analyzeWithAi } from "@/lib/analysis.server";
import type { AnalysisInput, RepositoryEvidence } from "@/lib/analysis";
import { judgeTotal } from "@/lib/api";

const input: AnalysisInput = { project: { id: "budget", repoUrl: "https://github.com/test/budget" }, criteria: [{ id: "technical", name: "Technical quality", weight: 100 }] };
const quote = "Public source provides documented connector evidence.";
const repo: RepositoryEvidence = {
  name: "test/budget", url: input.project.repoUrl, description: "Documented connectors", languages: ["TypeScript"],
  readme: quote + "x".repeat(24000), commits: Array.from({ length: 100 }, () => "2026-11-29T00:00:00Z"), commitsTruncated: true,
  documents: Array.from({ length: 7 }, (_, index) => ({ path: index === 0 ? "README.md" : `file${index}.ts`, url: `${input.project.repoUrl}/blob/main/${index === 0 ? "README.md" : `file${index}.ts`}`, text: quote + "x".repeat(12000) + " quote outside every sample" })),
};
const answer = (citation = quote) => new Response(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: JSON.stringify({ summary: ["Documented source.", "Sample reviewed.", "Execution unknown."], does: "Documents connectors.", doesNot: "Runtime unknown.", drafts: [{ criterionId: "technical", score: 7, reason: "Documentation only.", sourcePath: "README.md", quote: citation }] }) } }] }));
let savedKey: string | undefined;
beforeEach(() => { savedKey = process.env["GROQ_API_KEY"]; process.env["GROQ_API_KEY"] = "test-only-key"; });
afterEach(() => {
  vi.unstubAllGlobals();
  if (savedKey === undefined) delete process.env["GROQ_API_KEY"];
  else process.env["GROQ_API_KEY"] = savedKey;
});

describe("bounded repository analysis", () => {
  it.each([8000, 4000, 2000])("limits total document text to %i characters without changing originals", (budget) => {
    const sample = compactEvidence(repo, budget);
    expect(sample.documents.reduce((sum, doc) => sum + doc.text.length, 0)).toBeLessThanOrEqual(budget);
    expect(sample.documents).toHaveLength(7);
    for (const doc of sample.documents) expect(repo.documents.find((source) => source.path === doc.path)?.text.startsWith(doc.text)).toBe(true);
    expect(repo.documents[0]?.text.length).toBeGreaterThan(12000);
  });

  it("retries 413 with smaller inputs and a 2048-token output cap, preserving evidence and judge-only scores", async () => {
    const calls: { body: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, options: { body: string }) => {
      calls.push(options);
      return calls.length < 3 ? new Response("private provider body", { status: 413 }) : answer();
    }));
    const report = await analyzeWithAi(input, repo);
    const sizes = calls.map(({ body }) => {
      const request = JSON.parse(body);
      expect(request.max_tokens).toBe(2048);
      const payload = JSON.parse(request.messages[1].content);
      expect(payload.repository.readme).toBeUndefined();
      return payload.repository.documents.reduce((sum: number, doc: { text: string }) => sum + doc.text.length, 0);
    });
    expect(sizes).toEqual([8000, 4000, 2000]);
    expect(report.repositoryEvidence).toBe(repo);
    expect(report.drafts?.["technical"]?.[0]?.score).toBe(7);
    expect(report.drafts?.["technical"]?.[0]?.evidence).toContain(quote);
    expect(judgeTotal({}, input.criteria)).toBeNull();
  });

  it("rejects citations outside the successful smaller sample", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("large", { status: 413 })).mockResolvedValueOnce(answer("quote outside every sample"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(analyzeWithAi(input, repo)).rejects.toThrow("unsupported evidence");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("stops after three oversized attempts without saving a report or leaking provider bodies", async () => {
    const fetchMock = vi.fn(async () => new Response("private provider body", { status: 413 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(analyzeWithAi(input, repo)).rejects.toThrow("No report was saved");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not retry unrelated provider errors as size errors", async () => {
    const fetchMock = vi.fn(async () => new Response("private provider body", { status: 404 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(analyzeWithAi(input, repo)).rejects.toThrow("404");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rejects incomplete output instead of saving partial recommendations", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ choices: [{ finish_reason: "length", message: { content: "{}" } }] }))));
    await expect(analyzeWithAi(input, repo)).rejects.toThrow("did not complete");
  });
});