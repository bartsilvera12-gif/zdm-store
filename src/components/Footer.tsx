import Link from "next/link";
import { Logo } from "./Photo";

export function Footer({ instagram }: { instagram: string }) {
  const shop = [
    { href: "/shop", label: "Tienda" },
    { href: "/collections", label: "Colecciones" },
    { href: "/lookbook", label: "Lookbook" },
    { href: "/about", label: "Nosotros" },
    { href: "/contact", label: "Contacto" },
  ];
  const info = [
    { href: "/envios", label: "Envíos" },
    { href: "/cambios", label: "Cambios y devoluciones" },
    { href: "/terminos", label: "Términos" },
    { href: "/privacidad", label: "Privacidad" },
  ];
  const link = "label block py-2 text-white/70 transition-colors hover:text-white";
  return (
    <footer className="bg-ink text-white">
      <div className="grid gap-12 px-4 pb-8 pt-14 md:grid-cols-[1fr_auto_auto] md:gap-24 md:px-8 md:pt-20">
        <Link href="/" aria-label="ZDM — Inicio" className="block w-40 md:w-56">
          <Logo tone="white" className="h-auto w-full" />
        </Link>
        <nav aria-label="Tienda">
          <ul>
            {shop.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
            {instagram && (
              <li>
                <a href={instagram} target="_blank" rel="noopener noreferrer" className={link}>
                  Instagram
                </a>
              </li>
            )}
          </ul>
        </nav>
        <nav aria-label="Información">
          <ul>
            {info.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={link}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="flex items-center justify-between border-t border-white/15 px-4 py-5 text-[11px] uppercase tracking-[0.14em] text-white/50 md:px-8">
        <span>© {new Date().getFullYear()} ZDM</span>
        <span>Paraguay</span>
      </div>
    </footer>
  );
}
