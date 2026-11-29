import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CosmicNotice } from "@/components/cosmic-notice";
import {
  COSMIC_NOTICE_SEEN_KEY,
  markCosmicReady,
  resetCosmicReadyForTest,
} from "@/lib/cosmic-status";

beforeEach(() => {
  vi.useFakeTimers();
  resetCosmicReadyForTest();
  window.localStorage.clear();
  document.documentElement.classList.remove("cosmic-notice-seen");
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const noticeText = () => screen.getByRole("status").textContent ?? "";

describe("First-visit cosmic starfield notice", () => {
  it("is on screen while the starfield is still loading, not only once it is done", () => {
    render(<CosmicNotice />);
    // Present in the very render pass it mounts in, before any download signal.
    expect(noticeText()).toContain("Loading the cosmic starfield");
  });

  it("confirms once the starfield paints its first frame, then remembers the visit", () => {
    render(<CosmicNotice />);
    act(() => {
      markCosmicReady();
    });
    // Still on the loading line: the minimum display time has not elapsed.
    expect(noticeText()).toContain("Loading the cosmic starfield");

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(noticeText()).toContain("Cosmic starfield active");

    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(window.localStorage.getItem(COSMIC_NOTICE_SEEN_KEY)).toBe("1");

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("keeps the loading line up until the starfield actually reports a painted frame", () => {
    render(<CosmicNotice />);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(noticeText()).toContain("Loading the cosmic starfield");
    expect(window.localStorage.getItem(COSMIC_NOTICE_SEEN_KEY)).toBeNull();
  });

  it("is taken out of the page once an earlier visit recorded the notice", () => {
    window.localStorage.setItem(COSMIC_NOTICE_SEEN_KEY, "1");
    render(<CosmicNotice />);
    expect(screen.queryByRole("status")).toBeNull();
  });
});
