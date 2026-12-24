"use client";

import { motion, useReducedMotion } from "motion/react";

const EXPO = [0.16, 1, 0.3, 1] as const;
const QUART = [0.76, 0, 0.24, 1] as const;
const view = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Título que entra desde una máscara, palabra por palabra. Acepta saltos de línea. */
export function MaskText({ text, className = "", delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  let i = 0;
  return (
    <motion.span className={className} initial={reduce ? "show" : "hide"} whileInView="show" viewport={view} aria-label={text.replace(/\n/g, " ")}>
      {text.split("\n").map((line, li) => (
        <span key={li} className="block overflow-hidden pt-[0.06em]" aria-hidden>
          {line.split(" ").map((word, wi) => {
            const n = i++;
            return (
              <motion.span
                key={wi}
                className="inline-block"
                variants={{ hide: { y: "110%" }, show: { y: 0, transition: { duration: 0.9, ease: EXPO, delay: delay + n * 0.08 } } }}
              >
                {word}
                {wi < line.split(" ").length - 1 ? "\u00A0" : ""}
              </motion.span>
            );
          })}
        </span>
      ))}
    </motion.span>
  );
}

/** Fotografía grande que se descubre con una máscara. */
export function ImageReveal({
  children,
  className = "",
  from = "bottom",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  from?: "bottom" | "left" | "top";
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const hidden = from === "left" ? "inset(0% 100% 0% 0%)" : from === "top" ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)";
  // El contenedor observado no lleva máscara: un elemento totalmente recortado
  // puede no contar como visible para IntersectionObserver.
  return (
    <motion.div className={className} initial={reduce ? "show" : "hide"} whileInView="show" viewport={view}>
      <motion.div
        className="absolute inset-0"
        variants={{ hide: { clipPath: hidden }, show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.1, ease: QUART, delay } } }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Aparición simple, para bloques comerciales (grillas, paneles). */
export function FadeIn({
  children,
  className = "",
  delay = 0,
  x = 0,
  y = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  x?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={view}
      transition={{ duration: 0.7, ease: EXPO, delay }}
    >
      {children}
    </motion.div>
  );
}
