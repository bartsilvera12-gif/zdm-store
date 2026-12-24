import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ZDM — Streetwear", template: "%s — ZDM" },
  description: "ZDM. Streetwear independiente. Built to stand out.",
  openGraph: { title: "ZDM — Streetwear", siteName: "ZDM", type: "website", locale: "es_PY" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

// Decide antes del primer pintado si corresponde la entrada de marca (una vez por sesión).
const introScript = `try{var d=document.documentElement;if(sessionStorage.getItem('zdm-intro')){d.dataset.intro='done'}else{sessionStorage.setItem('zdm-intro','1');d.dataset.intro='play'}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${anton.variable} ${inter.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
