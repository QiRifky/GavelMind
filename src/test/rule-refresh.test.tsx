import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ContextDeck } from "@/routes/app.p.$id";
import { addProjects, analyzeProject, confirmEventRules, reportForEvent, saveEvent, saveJudgeScore, snapshot, updateEventRules } from "@/lib/api";
import { analyzeRepository } from "@/lib/analysis.functions";
import { fixtureReport } from "./analysis-fixture";
import { analysisInput } from "@/lib/analysis";

afterEach(cleanup);
it("refreshes confirmed-rule evidence through the analysis flow without overwriting judge scores", async () => {
  saveEvent("Hacksgiving", "https://example.com/event");
  updateEventRules([{ id: "event-repo", label: "Provide a public repository", enabled: true }]);
  confirmEventRules();
  const project = addProjects(["https://github.com/test/refresh-rules"])[0];
  if (!project) throw new Error("Missing project");
  const report = await analyzeProject(project.id);
  saveJudgeScore(project.id, "c1", { score: 8 });
  render(<ContextDeck r={reportForEvent(report, snapshot().event)} />);
  fireEvent.click(screen.getByRole("tab", { name: "Rules check" }));
  vi.mocked(analyzeRepository).mockImplementationOnce(async (options) => ({ ok: true, report: fixtureReport(analysisInput.parse(options?.data)) }));
  fireEvent.click(screen.getByRole("button", { name: "Refresh evidence" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Refresh evidence" })).toBeEnabled());
  expect(analysisInput.parse(vi.mocked(analyzeRepository).mock.lastCall?.[0]?.data).rules).toEqual([{ id: "event-repo", label: "Provide a public repository" }]);
  expect(snapshot().judge[project.id]?.["c1"]?.score).toBe(8);
  expect(reportForEvent(snapshot().reports[project.id] ?? report, snapshot().event).checks.find((c) => c.id === "event-repo")?.result).toBe("pass");
});