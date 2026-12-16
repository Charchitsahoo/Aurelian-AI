"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Star } from "lucide-react";

import { cn } from "@/lib/utils";

import { Guide } from "./guide";
import { landmarks } from "./landmarks";
import { Photo } from "./photo";
import { stops } from "./stops";

// Scrolling is split into a walk and then a pause for every stop.
const WALK = 1;
const PAUSE = 1.2;
const TOTAL = stops.length * (WALK + PAUSE);

/** How far the guide has gone (in stops) after this share of the scrolling. */
function distanceAt(share: number) {
  const units = share * TOTAL;
  const leg = Math.min(stops.length - 1, Math.floor(units / (WALK + PAUSE)));
  return leg + Math.min(1, (units - leg * (WALK + PAUSE)) / WALK);
}

/** The distant Old Town, repeated to line the whole walk. */
function Rooftops() {
  return (
    <svg viewBox="0 0 540 160" className="h-full w-auto shrink-0" aria-hidden>
      <path fill="var(--hill)" d="M0 160V96l30-22 30 22V70h12V58h10v12h12v40l36-28 36 28V60l8-40 8 40v54l30-24 30 24V84h50V66l20-18 20 18v40l34-26 34 26V78l26-20 26 20v34l44-30 44 30v48Z" />
    </svg>
  );
}

/** A guide walks through the city as the page scrolls, showing one feature at each landmark. */
export function Walk() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(-1);
  const [walking, setWalking] = useState(false);
  const [back, setBack] = useState(false);

  useEffect(() => {
    const element = section.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let shown = 0;

    const share = () => {
      const { top, height } = element.getBoundingClientRect();
      const room = height - window.innerHeight;
      return Math.min(1, Math.max(0, (64 - top) / (room + 64)));
    };

    // Glide towards where the scroll bar says the guide should be.
    const step = () => {
      const target = distanceAt(share());
      const gap = target - shown;
      const arrived = Math.abs(gap) < 0.004;
      shown = arrived ? target : shown + Math.sign(gap) * Math.max(0.004, Math.abs(gap) * 0.12);
      element.style.setProperty("--walked", shown.toFixed(4));
      const nearest = Math.round(shown);
      setActive(nearest > 0 && Math.abs(shown - nearest) < 0.12 ? nearest - 1 : -1);
      setWalking(!arrived);
      if (!arrived) setBack(gap < 0);
      frame = arrived ? 0 : requestAnimationFrame(step);
    };
    const wake = () => (frame ||= requestAnimationFrame(step));

    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  function goTo(index: number) {
    const element = section.current!;
    const top = element.getBoundingClientRect().top + window.scrollY - 64;
    const room = element.offsetHeight - window.innerHeight + 64;
    const units = index * (WALK + PAUSE) + WALK + PAUSE / 2;
    window.scrollTo({ top: top + (units / TOTAL) * room, behavior: "smooth" });
  }

  const speech = walking
    ? "Follow me…"
    : active >= 0
      ? `This is ${stops[active].place}!`
      : "Scroll, and walk with me";

  return (
    <section ref={section} id="tour" className="walk scene scroll-mt-16" aria-label="A walk through the features">
      <div className="walk-pin bg-linear-to-b from-(--sky-top) to-(--sky-bottom)">
        <div className="walk-stage" data-walking={walking || undefined}>
          <div className="walk-far">
            {Array.from({ length: 8 }, (_, i) => (
              <Rooftops key={i} />
            ))}
          </div>
          {landmarks.map((Landmark, i) => (
            <div key={i} className="walk-landmark" style={{ "--at": i + 1 } as React.CSSProperties}>
              <Landmark />
            </div>
          ))}
          <div className="walk-ground" />
          <div className="walk-guide">
            <p className="walk-speech">{speech}</p>
            <div className={cn("h-full", back && "-scale-x-100")}>
              <Guide />
            </div>
          </div>
        </div>

        <ol className="walk-cards">
          {stops.map(({ icon: Icon, place, title, text, points, photo }, i) => (
            <li key={place} className="walk-card" data-active={active === i || undefined}>
              <div className="walk-photo">
                {photo ? (
                  <Photo {...photo} />
                ) : (
                  <div className="grid aspect-[4/3] place-items-center rounded-3xl bg-linear-to-br from-accent via-bubble to-muted">
                    <Star className="float size-20 fill-amber-300 text-amber-500" aria-hidden />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-xs font-medium tracking-widest text-primary uppercase">
                  <Icon className="size-4" aria-hidden /> Stop {i + 1} · {place}
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-balance sm:text-2xl">{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {points.map((point, n) => (
                    <li key={point} className="walk-point flex items-center gap-2" style={{ "--n": n } as React.CSSProperties}>
                      <Check className="size-4 shrink-0 text-primary" aria-hidden /> {point}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        <div className="walk-dots">
          {stops.map((stop, i) => (
            <button
              key={stop.place}
              type="button"
              aria-label={`Walk to ${stop.place}`}
              aria-current={active === i ? "step" : undefined}
              onClick={() => goTo(i)}
              className="h-2.5 w-2.5 cursor-pointer rounded-full bg-white/50 transition-all aria-[current=step]:w-8 aria-[current=step]:bg-white"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
