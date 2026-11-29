import { useEffect, useRef, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import {
  hasSeenCosmicNotice,
  markCosmicNoticeSeen,
  subscribeCosmicReady,
} from "@/lib/cosmic-status";

/** Shortest time the loading line stays up after hydration, so it never flashes. */
const MIN_PREPARING_MS = 900;
/** How long the confirmation stays up before it fades away. */
const ACTIVE_MS = 1800;
/** Fade-out duration, matched to the opacity transition below. */
const FADE_MS = 400;

type Phase = "preparing" | "active" | "fading" | "hidden";

/**
 * First-visit pill in the lower corner of the landing page.
 *
 * It is part of the page's initial markup, so the loading line is on screen
 * while the page is still being fetched and hydrated — not only once the
 * starfield has finished. It confirms when the canvas paints its first frame,
 * fades out, and an inline script in __root.tsx keeps it hidden on devices that
 * already saw it.
 */
export function CosmicNotice() {
  const [phase, setPhase] = useState<Phase>("preparing");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (hasSeenCosmicNotice()) {
      setPhase("hidden");
      return;
    }

    let painted = false;
    let minDisplayElapsed = false;

    const clearTimers = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };

    const goActive = () => {
      setPhase("active");
      const reduceMotion = window
        .matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      timers.current.push(
        window.setTimeout(() => {
          markCosmicNoticeSeen();
          if (reduceMotion) {
            setPhase("hidden");
            return;
          }
          setPhase("fading");
          timers.current.push(
            window.setTimeout(() => setPhase("hidden"), FADE_MS),
          );
        }, ACTIVE_MS),
      );
    };

    const tryActive = () => {
      if (painted && minDisplayElapsed) goActive();
    };

    const unsubscribe = subscribeCosmicReady(() => {
      painted = true;
      tryActive();
    });
    timers.current.push(
      window.setTimeout(() => {
        minDisplayElapsed = true;
        tryActive();
      }, MIN_PREPARING_MS),
    );

    return () => {
      unsubscribe();
      clearTimers();
    };
  }, []);

  if (phase === "hidden") return null;

  const confirmed = phase === "active" || phase === "fading";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`cosmic-notice glass-nav pointer-events-none fixed bottom-4 right-4 z-40 flex max-w-[min(20rem,calc(100vw-2rem))] items-center gap-2 rounded-full px-3 py-1.5 text-[11px] leading-none transition-opacity duration-300 motion-reduce:transition-none sm:bottom-6 sm:right-6 ${
        phase === "fading" ? "opacity-0" : "opacity-100"
      }`}
    >
      {confirmed ? (
        <Check className="size-3.5 shrink-0 text-primary" />
      ) : (
        <Sparkles className="size-3.5 shrink-0 animate-pulse text-primary motion-reduce:animate-none" />
      )}
      <span className={confirmed ? "text-foreground" : "text-muted-foreground"}>
        {confirmed
          ? "Cosmic starfield active"
          : "Loading the cosmic starfield…"}
      </span>
    </div>
  );
}
