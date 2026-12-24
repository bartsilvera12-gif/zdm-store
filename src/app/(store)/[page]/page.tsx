import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

const PAGES: Record<string, { title: string; key: keyof Settings }> = {
  about: { title: "Nosotros", key: "aboutText" },
  contact: { title: "Contacto", key: "contactText" },
  envios: { title: "Envíos", key: "enviosText" },
  cambios: { title: "Cambios y devoluciones", key: "cambiosText" },
  terminos: { title: "Términos", key: "terminosText" },
  privacidad: { title: "Privacidad", key: "privacidadText" },
};

type Props = { params: Promise<{ page: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await params;
  return PAGES[page] ? { title: PAGES[page].title } : {};
}

export default async function InfoPage({ params }: Props) {
  const { page } = await params;
  const def = PAGES[page];
  if (!def) notFound();
  const { settings } = getStore();
  const text = String(settings[def.key] ?? "");
  return (
    <div className="min-h-[70svh] px-4 pb-24 pt-[calc(var(--header-h)+2rem)] md:px-8 md:pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display text-[clamp(3rem,7.4vw,7.5rem)]">{def.title}.</h1>
      <div className="mt-8 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-coal">
        {text || <p className="text-mute">Contenido pendiente. ZDM todavía no cargó este texto; se edita desde el panel, en Configuración.</p>}
      </div>
      {page === "contact" && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {settings.whatsapp && (
            <li>
              <a className="btn" href={waLink(settings.whatsapp, "Hola ZDM")} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </li>
          )}
          {settings.instagram && (
            <li>
              <a className="btn btn-outline" href={settings.instagram} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
          )}
          {settings.email && (
            <li>
              <a className="btn btn-outline" href={`mailto:${settings.email}`}>
                {settings.email}
              </a>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
