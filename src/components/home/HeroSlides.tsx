"use client";

import { getImageProps } from "next/image";
import { useEffect, useState } from "react";
import { loaderFor } from "@/lib/img";

/** `position`: punto de la foto que se conserva al recortar (object-position). */
export type Slide = { image: string; imageMobile: string; position?: string };

const INTERVAL = 6000;

/** Fotos de portada que rotan con un fundido suave. Sin zoom ni desplazamientos. */
export function HeroSlides({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => {
      // No avanza mientras la pestaña está oculta.
      if (!document.hidden) setActive((a) => (a + 1) % slides.length);
    }, INTERVAL);
    return () => clearTimeout(id);
  }, [slides.length, active]);

  return (
    <>
      {slides.map((s, i) => {
        const first = i === 0;
        const common = { alt: "", fill: true, quality: 75, sizes: "100vw", priority: first } as const;
        const desktop = getImageProps({ ...common, src: s.image, ...loaderFor(s.image) }).props;
        const mobileSrc = s.imageMobile || s.image;
        const mobile = getImageProps({ ...common, src: mobileSrc, ...loaderFor(mobileSrc) }).props;
        return (
          <picture key={i} className={`absolute inset-0 transition-opacity duration-[1400ms] ease-in-out ${i === active ? "opacity-100" : "opacity-0"}`}>
            <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img {...mobile} style={{ ...mobile.style, objectPosition: s.position || "50% 25%" }} fetchPriority={first ? "high" : "low"} className="photo h-full w-full object-cover" />
          </picture>
        );
      })}
      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-0.5 z-10 flex justify-center md:bottom-3" role="tablist" aria-label="Fotos de portada">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Foto ${i + 1}`}
              onClick={() => setActive(i)}
              className="grid h-6 w-6 place-items-center"
            >
              <span className={`block h-2 w-2 rounded-full transition-all duration-500 ${i === active ? "scale-125 bg-white" : "bg-white/40 hover:bg-white/70"}`} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
