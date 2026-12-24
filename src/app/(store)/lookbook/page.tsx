import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";
import { ImageReveal, MaskText } from "@/components/Reveal";
import { getStore } from "@/lib/store";

export const metadata: Metadata = { title: "Lookbook", description: "Campañas y colecciones ZDM." };

export default function LookbookPage() {
  const { campaigns } = getStore();
  return (
    <div className="pb-24 pt-[calc(var(--header-h)+2rem)] md:pt-[calc(var(--header-h)+3rem)]">
      <h1 className="display px-4 text-[clamp(4rem,15vw,16rem)] md:px-8">
        <MaskText text="Lookbook." />
      </h1>
      {campaigns.length === 0 && <p className="mt-8 px-4 text-sm text-mute md:px-8">Todavía no hay campañas publicadas.</p>}
      <div className="mt-8 space-y-16 md:mt-12 md:space-y-28">
        {campaigns.map((c, i) => (
          <article key={c.id} className={i % 2 ? "md:pl-[18vw]" : "md:pr-[18vw]"}>
            <Link href={`/lookbook/${c.slug}`} className="group block">
              <ImageReveal from={i % 2 ? "left" : "bottom"} className="relative aspect-[4/5] overflow-hidden md:aspect-[16/9]">
                <div className="absolute inset-0 bg-ink" />
                <Photo src={c.cover} alt={c.title} sizes="(min-width: 768px) 82vw, 100vw" priority={i === 0} className="transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]" />
              </ImageReveal>
              <div className="mt-4 flex items-baseline justify-between gap-4 px-4 md:px-8">
                <h2 className="display text-[clamp(2.2rem,5vw,5rem)]">{c.title}</h2>
                <p className="label shrink-0 text-mute">
                  {c.season} · {c.items.length} imágenes
                </p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
