"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "./Photo";
import { CloseButton, Scrim, useOverlay } from "./Overlays";
import { useStore } from "./StoreProvider";

const EXPO = [0.16, 1, 0.3, 1] as const;

const NAV = [
  { href: "/shop", label: "Tienda" },
  { href: "/shop?sort=new", label: "Novedades" },
  { href: "/collections", label: "Colecciones" },
  { href: "/lookbook", label: "Lookbook" },
];

export function Header({ categories }: { categories: { slug: string; name: string }[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, ready, setCartOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useOverlay(menu, () => setMenu(false));
  useOverlay(search, () => setSearch(false));
  useEffect(() => {
    if (search) inputRef.current?.focus();
  }, [search]);

  // Transparente solo sobre el hero de la Home (fotografía oscura = contraste suficiente).
  const overHero = pathname === "/" && !scrolled && !search;
  const tone = overHero ? "text-white" : "text-ink";
  const item = "label py-3 transition-opacity hover:opacity-60";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] transition-colors duration-500 ${tone} ${
          overHero ? "bg-transparent" : "bg-white"
        } ${!overHero && scrolled ? "border-b border-line" : "border-b border-transparent"}`}
      >
        {/* 1fr / auto / 1fr: el logo queda centrado sin importar el ancho de los extremos */}
        <div className="grid h-full grid-cols-[1fr_auto_1fr] items-center px-4 md:px-8">
          <div className="flex items-center">
            <button type="button" onClick={() => setMenu(true)} aria-label="Abrir menú" aria-expanded={menu} className="-ml-2 grid h-11 w-11 place-items-center md:hidden">
              <svg width="22" height="12" viewBox="0 0 22 12" aria-hidden>
                <path d="M0 1h22M0 11h22" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <nav aria-label="Principal" className="hidden gap-7 md:flex">
              {NAV.map((n) => (
                <Link key={n.label} href={n.href} className={item}>
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>

          <Link href="/" aria-label="ZDM — Inicio" className="relative block h-[48px] w-[52px] md:h-[58px] md:w-[62px]">
            <Logo tone="black" priority className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${overHero ? "opacity-0" : "opacity-100"}`} />
            <Logo tone="white" priority className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${overHero ? "opacity-100" : "opacity-0"}`} />
          </Link>

          <div className="flex items-center justify-end md:gap-7">
            <button type="button" onClick={() => setSearch(true)} className={`${item} hidden md:block`}>
              Buscar
            </button>
            <button type="button" onClick={() => setSearch(true)} aria-label="Buscar" className="grid h-11 w-11 place-items-center md:hidden">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
                <circle cx="7.5" cy="7.5" r="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M12 12l5 5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <Link href="/account" className={`${item} hidden md:block`}>
              Cuenta
            </Link>
            <button type="button" onClick={() => setCartOpen(true)} className={`${item} -mr-1 min-w-[5rem] px-1 text-right tabular-nums`} aria-label={`Bolsa, ${count} productos`}>
              Bolsa ({ready ? count : 0})
            </button>
          </div>
        </div>
      </header>

      {/* Búsqueda */}
      <AnimatePresence>
        {search && (
          <>
            <Scrim onClick={() => setSearch(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Buscar"
              className="fixed inset-x-0 top-0 z-[70] bg-white px-4 pb-8 pt-3 md:px-8"
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.45, ease: EXPO }}
            >
              <div className="flex justify-end">
                <CloseButton onClick={() => setSearch(false)} />
              </div>
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = inputRef.current?.value.trim() ?? "";
                  setSearch(false);
                  router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
                }}
                className="mx-auto flex max-w-3xl items-end gap-4 border-b border-ink"
              >
                <label htmlFor="site-search" className="sr-only">
                  Buscar prendas
                </label>
                <input id="site-search" ref={inputRef} type="search" placeholder="BUSCAR PRENDAS" autoComplete="off" className="display w-full bg-transparent py-3 text-4xl outline-none placeholder:text-line md:text-6xl" />
                <button type="submit" className="label py-4">
                  Buscar
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Menú mobile */}
      <AnimatePresence>
        {menu && (
          <>
            <Scrim onClick={() => setMenu(false)} />
            <motion.nav
              aria-label="Menú"
              className="fixed inset-y-0 left-0 z-[70] flex w-[86vw] max-w-[400px] flex-col bg-white px-5 pb-8"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.55, ease: EXPO }}
            >
              <div className="flex h-[var(--header-h)] items-center justify-between">
                <span className="label text-mute">Menú</span>
                <CloseButton onClick={() => setMenu(false)} />
              </div>
              <ul className="mt-4">
                {NAV.map((n, i) => (
                  <li key={n.label} className="overflow-hidden">
                    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} transition={{ duration: 0.6, ease: EXPO, delay: 0.12 + i * 0.06 }}>
                      <Link href={n.href} onClick={() => setMenu(false)} className="display block py-2 text-[44px]">
                        {n.label}
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45, duration: 0.4 }} className="mt-8 flex flex-1 flex-col">
                {categories.length > 0 && (
                  <ul className="grid grid-cols-2 gap-x-4 border-t border-line pt-5">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link href={`/shop?category=${c.slug}`} onClick={() => setMenu(false)} className="label block py-3">
                          {c.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto flex gap-6 border-t border-line pt-5">
                  <Link href="/account" onClick={() => setMenu(false)} className="label py-2">
                    Cuenta
                  </Link>
                  <Link href="/contact" onClick={() => setMenu(false)} className="label py-2">
                    Contacto
                  </Link>
                </div>
              </motion.div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
