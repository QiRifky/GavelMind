import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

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

import { LandingPage } from "@/routes/index";

const GITHUB_URL = "https://github.com/QiRifky/GavelMind";

afterEach(cleanup);

const githubLinks = () =>
  screen.getAllByRole("link").filter((a) => a.getAttribute("href") === GITHUB_URL);

describe("Landing page how-it-works, quickstart and GitHub links", () => {
  it("explains how the workflow runs, step by step", () => {
    render(<LandingPage />);
    expect(screen.getByText("HOW IT WORKS")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "From event page to final decision." })).toBeTruthy();
    for (const title of [
      "Create an event folder.",
      "Fill the review queue.",
      "AI prepares the material.",
      "You make every call.",
      "Rank, pick winners, finalize.",
      "AI never declares a winner.",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeTruthy();
    }
  });

  it("shows how to run the app with clone/install/dev commands", () => {
    render(<LandingPage />);
    expect(screen.getByRole("heading", { name: "Get GavelMind running in minutes." })).toBeTruthy();
    const code = screen.getByText(/git clone https:\/\/github\.com\/QiRifky\/GavelMind\.git/).textContent ?? "";
    for (const line of ["bun install", "bun dev", "GH_GATEWAY", "GROQ_API_KEY"]) {
      expect(code.includes(line) || screen.getAllByText(new RegExp(line)).length > 0).toBe(true);
    }
  });

  it("links to the owner's GitHub repository", () => {
    render(<LandingPage />);
    const links = githubLinks();
    expect(links.length).toBeGreaterThanOrEqual(2);
    for (const link of links) {
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toContain("noreferrer");
    }
  });
});
