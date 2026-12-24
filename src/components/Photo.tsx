import Image from "next/image";

const optimizable = (src: string) => src.startsWith("/") || src.startsWith("https://images.unsplash.com/");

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
      unoptimized={!optimizable(src)}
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
