import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../lib/utils";
import { FEATURES, VISIBLE } from "./features";

const AUTOPLAY_MS = 2600;
const SWIPE_PX = 40;
const COUNT = FEATURES.length;
// The first VISIBLE slides are repeated at the end so the strip can loop without a visible jump.
const SLIDES = [...FEATURES, ...FEATURES.slice(0, VISIBLE)];

const matches = (query: string) =>
  typeof window.matchMedia === "function" && window.matchMedia(query).matches;

// Autoplay is desktop-only and never for users who prefer reduced motion.
const canAutoplay = () =>
  matches("(min-width: 900px)") && !matches("(prefers-reduced-motion: reduce)");

// Shows VISIBLE feature cards at a time and slides one step at a time with a smooth transition.
// Moves on swipe or dot tap everywhere, and also auto-advances on desktop (paused on hover/focus).
export function FeatureCarousel() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);

  const next = useCallback(() => {
    setAnimate(true);
    setIndex((i) => i + 1);
  }, []);

  const prev = useCallback(() => {
    if (index === 0) {
      // Jump to the cloned tail without animating, then slide back one step.
      setAnimate(false);
      setIndex(COUNT);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setIndex(COUNT - 1);
        }),
      );
    } else {
      setAnimate(true);
      setIndex(index - 1);
    }
  }, [index]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      if (canAutoplay()) next();
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, next]);

  const handleTransitionEnd = () => {
    if (index >= COUNT) {
      setAnimate(false);
      setIndex(index - COUNT);
    }
  };

  const activeDot = index % COUNT;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Key features"
      className="w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={(e) => {
        startX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const delta = e.clientX - startX.current;
        startX.current = null;
        if (delta <= -SWIPE_PX) next();
        else if (delta >= SWIPE_PX) prev();
      }}
    >
      <div className="overflow-hidden">
        <div
          data-testid="carousel-track"
          className={cn(
            "flex touch-pan-y",
            animate
              ? "transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none"
              : "transition-none",
          )}
          style={{ transform: `translateX(-${(index * 100) / VISIBLE}%)` }}
          onTransitionEnd={handleTransitionEnd}
        >
          {SLIDES.map(({ Icon, title, description }, i) => (
            <div
              key={i}
              className="w-1/3 shrink-0 px-1"
              aria-hidden={i >= COUNT ? true : undefined}
            >
              <div className="flex h-full flex-col items-center rounded-2xl bg-white/70 px-1.5 py-3 text-center backdrop-blur-sm">
                <Icon size={24} className="text-teal-700" aria-hidden="true" />
                <b className="mt-1.5 text-xs font-semibold text-teal-900">{title}</b>
                <span className="mt-0.5 text-[10.5px] leading-tight text-muted-foreground">
                  {description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-1.5">
        {FEATURES.map((f, i) => (
          <button
            key={f.title}
            type="button"
            aria-label={`Show ${f.title}`}
            aria-current={i === activeDot ? "true" : undefined}
            onClick={() => {
              setAnimate(true);
              setIndex(i);
            }}
            className={cn(
              "h-1.5 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              i === activeDot ? "w-4 bg-teal" : "w-1.5 bg-teal-700/30",
            )}
          />
        ))}
      </div>
    </section>
  );
}
