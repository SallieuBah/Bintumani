"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Fades sections in as they scroll into view. Without JavaScript everything stays visible.
export function RevealInit() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    root.classList.add("js-reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    const failsafe = setTimeout(() => document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in")), 4000);
    return () => (io.disconnect(), clearTimeout(failsafe));
  }, [path]);
  return null;
}

// Counts a number up from zero when it scrolls into view.
export function CountUp({ to, prefix = "", suffix = "", decimals = 0 }: { to: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setV(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1400);
        setV(to * (1 - (1 - p) ** 3));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => (io.disconnect(), cancelAnimationFrame(raf));
  }, [to]);
  return (
    <span ref={ref}>
      {prefix}
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

// Live countdown to a date. Shows a plain message before it loads and after the date passes.
export function Countdown({ to }: { to: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const end = new Date(to).getTime();
    const tick = () => setLeft(end - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [to]);
  if (left === null) return <span className="cd-wait">Applications are open</span>;
  if (left <= 0) return <span className="cd-wait">Applications for this cohort have closed</span>;
  const parts: [number, string][] = [
    [Math.floor(left / 864e5), "days"],
    [Math.floor(left / 36e5) % 24, "hours"],
    [Math.floor(left / 6e4) % 60, "min"],
    [Math.floor(left / 1e3) % 60, "sec"],
  ];
  return (
    <span className="cd" role="timer" aria-live="off">
      {parts.map(([n, l]) => (
        <span key={l} className="cd-cell">
          <b>{String(n).padStart(2, "0")}</b>
          <small>{l}</small>
        </span>
      ))}
    </span>
  );
}
