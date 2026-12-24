"use client";

import Image from "next/image";
import { loaderFor } from "@/lib/img";

/** Fotografía a sangre dentro de un contenedor `relative`. */
export function Photo({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (!src) return <div className={`absolute inset-0 bg-bone ${className}`} aria-hidden />;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      {...loaderFor(src)}
      className={`photo object-cover ${className}`}
    />
  );
}

export function Logo({ tone = "black", className = "", priority }: { tone?: "black" | "white"; className?: string; priority?: boolean }) {
  return (
    <Image
      src={`/brand/zdm-logo-${tone}.webp`}
      alt="ZDM"
      width={640}
      height={594}
      priority={priority}
      sizes="320px"
      className={className}
    />
  );
}
