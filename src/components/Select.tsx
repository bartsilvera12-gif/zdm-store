"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type Option = { value: string; label: string };

/**
 * Desplegable propio (reemplaza al <select> nativo del navegador).
 * Envía su valor en formularios mediante un input oculto con `name`.
 */
export function Select({
  name,
  options,
  defaultValue = "",
  placeholder = "Elegir",
  label,
  invalid,
  onChange,
}: {
  name?: string;
  options: Option[];
  defaultValue?: string;
  placeholder?: string;
  /** Nombre accesible del control. */
  label: string;
  invalid?: boolean;
  onChange?: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    // Al abrir, el foco va a la opción elegida (o a la primera).
    const items = listRef.current?.querySelectorAll<HTMLButtonElement>("button");
    const idx = Math.max(0, options.findIndex((o) => o.value === value));
    items?.[idx]?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (v: string) => {
    setValue(v);
    setOpen(false);
    onChange?.(v);
    ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  };

  const onListKey = (e: React.KeyboardEvent) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") (e.preventDefault(), items[Math.min(i + 1, items.length - 1)]?.focus());
    else if (e.key === "ArrowUp") (e.preventDefault(), items[Math.max(i - 1, 0)]?.focus());
    else if (e.key === "Home") (e.preventDefault(), items[0]?.focus());
    else if (e.key === "End") (e.preventDefault(), items[items.length - 1]?.focus());
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
  };

  return (
    <div ref={ref} className="relative">
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`${label}: ${current?.label ?? placeholder}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => (e.key === "ArrowDown" || e.key === "ArrowUp") && (e.preventDefault(), setOpen(true))}
        className={`field flex items-center justify-between gap-3 text-left transition-colors ${open || invalid ? "!border-ink" : ""}`}
      >
        <span className={`truncate ${current ? "" : "text-mute"}`}>{current?.label ?? placeholder}</span>
        <svg width="12" height="7" viewBox="0 0 12 7" fill="none" aria-hidden className={`shrink-0 transition-transform duration-300 ${open ? "rotate-180" : ""}`}>
          <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={id}
            role="listbox"
            aria-label={label}
            onKeyDown={onListKey}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="scroll-light absolute inset-x-0 top-full z-40 mt-1.5 max-h-64 overflow-y-auto rounded-[var(--radius)] border border-line bg-white p-1.5"
          >
            {options.map((o) => {
              const on = o.value === value;
              return (
                <li key={o.value} role="option" aria-selected={on}>
                  <button
                    type="button"
                    onClick={() => pick(o.value)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-md px-3 text-left text-[15px] outline-none transition-colors ${
                      on ? "bg-ink text-white" : "hover:bg-bone focus-visible:bg-bone"
                    }`}
                  >
                    {o.label}
                    {on && (
                      <svg width="12" height="9" viewBox="0 0 12 9" fill="none" aria-hidden>
                        <path d="M1 4.5L4.5 8 11 1" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
