import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (config: Record<string, unknown>) => ({
    ...config,
    useSearch: () => ({}),
    useNavigate: () => vi.fn(),
  }),
  Link: ({ children, to, ...props }: { children: ReactNode; to: string } & Record<string, unknown>) => (
    <a href={typeof to === "string" ? to : "#"} {...props}>{children}</a>
  ),
}));

vi.mock("@/components/workflow-nav", () => ({
  WorkflowNav: () => null,
  StepBody: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

import { Results } from "@/routes/app.results";
import { analyzePreview, createFolder, enqueuePreview, reopen, saveJudgeScore, snapshot, toggleWinner } from "@/lib/api";

afterEach(cleanup);

let projectId = "";
beforeAll(async () => {
  createFolder("Results final decision");
  const { project } = await analyzePreview("https://github.com/test/results-final", { stageMs: 0 });
  enqueuePreview(project.id);
  projectId = project.id;
});

const scoreEverything = () => {
  for (const id of ["c1", "c2", "c3", "c4"]) saveJudgeScore(projectId, id, { score: 8 });
};

describe("Results final decision and folder navigation", () => {
  it("links straight back to the event folder gallery", () => {
    render(<Results />);
    const link = screen.getByRole("link", { name: /all folders/i });
    expect(link.getAttribute("href")).toBe("/app");
  });

  it("keeps finalize locked until the judge has scored a project", () => {
    render(<Results />);
    expect(screen.getByRole("button", { name: /finalize results/i })).toBeDisabled();
  });

  it("finalizes the judge's own picks and ignores winner changes afterwards", () => {
    scoreEverything();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<Results />);
    fireEvent.click(screen.getByRole("button", { name: /pick winner/i }));
    expect(snapshot().winners).toEqual([projectId]);
    fireEvent.click(screen.getByRole("button", { name: /finalize results/i }));
    expect(snapshot().finalized).toBe(true);
    expect(snapshot().winners).toEqual([projectId]);
    expect(screen.getByText("Final")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /remove winner/i })).toBeDisabled();
    toggleWinner(projectId);
    expect(snapshot().winners).toEqual([projectId]);
    vi.mocked(window.confirm).mockRestore();
  });

  it("reopening clears the final mark and the winner picks", () => {
    reopen();
    const s = snapshot();
    expect(s.finalized).toBe(false);
    expect(s.winners).toEqual([]);
  });
});
