"use client";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { cx, Logo } from "./ui";

const TINT = ["255,255,255", "255,255,255", "214,200,255", "255,205,232", "176,205,255"];
/** A night sky: small dots and a few four-point stars that twinkle and drift slowly. */
function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!, c = el.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches; let w = 0, h = 0, raf = 0, last = 0;
    let stars: { x: number; y: number; r: number; big: boolean; tint: string; speed: number; at: number }[] = [];
    const draw = (t: number) => {
      c.clearRect(0, 0, w, h); const o = el.getBoundingClientRect(), b = el.parentElement!.querySelector(".auth-form")!.getBoundingClientRect(), L = b.left - o.left - 14, R = b.right - o.left + 14, T = b.top - o.top - 14, B = b.bottom - o.top + 14;
      for (const s of stars) {
        const y = ((s.y * h - (still ? 0 : t * .0035 * (s.big ? 1.6 : 1))) % h + h) % h, x = s.x * w; if (x > L && x < R && y > T && y < B) continue; // No star sits on the words.
        const glow = still ? .75 : .5 + .5 * Math.sin(t * .001 * s.speed + s.at); c.fillStyle = `rgba(${s.tint},${(s.big ? .35 + .65 * glow : .15 + .7 * glow).toFixed(3)})`; c.beginPath();
        if (s.big) { const r = s.r * (.8 + .3 * glow), k = r * .16; c.moveTo(x, y - r); c.quadraticCurveTo(x + k * .5, y - k * .5, x + r, y); c.quadraticCurveTo(x + k * .5, y + k * .5, x, y + r); c.quadraticCurveTo(x - k * .5, y + k * .5, x - r, y); c.quadraticCurveTo(x - k * .5, y - k * .5, x, y - r); } else c.arc(x, y, s.r, 0, 7);
        c.fill();
      }
    };
    const size = () => {
      w = el.clientWidth; h = el.clientHeight; const d = Math.min(devicePixelRatio, 2); el.width = w * d; el.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(w * h / 6200); if (Math.abs(stars.length - n) > n * .15) stars = Array.from({ length: n }, (_, i) => { const big = i % 11 === 0; return { x: Math.random(), y: Math.random(), r: big ? 4.5 + Math.random() * 5 : .5 + Math.random() * 1.5, big, tint: TINT[(Math.random() * TINT.length) | 0], speed: .5 + Math.random() * 1.6, at: Math.random() * 7 }; });
      draw(last);
    };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (t - last < 30) return; last = t; draw(t); };
    size(); const ro = new ResizeObserver(size); ro.observe(el); if (!still) raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}

/** Every log-in screen, for students and for the panels: one form in the middle of the sky. */
export function AuthPage({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("auth", className)}><Stars /><Link href="/" className="auth-logo"><Logo light size={28} /></Link><div className="auth-form">{children}</div></div>;
}
export function OrGoogle({ or, label, onClick }: { or: string; label: string; onClick: () => void }) {
  return <><div className="flex items-center gap-4 my-6 text-white/65"><span className="h-px flex-1 bg-white/20" />{or}<span className="h-px flex-1 bg-white/20" /></div>
    <button type="button" onClick={onClick} className="auth-glass w-full min-h-14 rounded-2xl font-semibold flex items-center justify-center gap-3"><svg aria-hidden width="22" height="22" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5Z" /><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6Z" /><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2Z" /><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48Z" /></svg>{label}</button></>;
}
