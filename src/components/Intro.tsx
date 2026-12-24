"use client";

import { useEffect } from "react";

/**
 * Entrada de marca. Es CSS puro (ver globals.css): no bloquea la navegación
 * (pointer-events: none) y solo corre si el script del <head> marcó data-intro="play".
 * Al terminar se marca como hecha para que el hero no vuelva a esperarla.
 */
export function Intro() {
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.intro !== "play") return;
    const t = setTimeout(() => (d.dataset.intro = "done"), 1400);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="intro" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/zdm-logo-black.webp" alt="" width={640} height={594} className="h-auto w-[min(46vw,240px)]" />
    </div>
  );
}
