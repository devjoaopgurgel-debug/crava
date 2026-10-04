import type { Metadata } from "next";
import "./globals.css";
import "./comparison-scene.css";
import "./premium-finish.css";
import { Manrope, Inter } from "next/font/google";
const display = Manrope({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "CRAVA — Se não tá cravado, não produz.",
  description: "Registre alterações, aprove com o cliente e produza com segurança. A CRAVA está em produção.",
  icons: { icon: "/assets/crava-symbol.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body className={`${display.variable} ${body.variable}`}>{children}</body></html>;
}



