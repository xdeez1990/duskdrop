import SplashScreen from "@/components/SplashScreen";
import { Header } from "@/components/Header";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Duskdrop — быстрый обмен кодом",
  description:
    "Мгновенный обмен фрагментами кода с подсветкой синтаксиса, короткими ссылками и автоматическим истечением срока жизни.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
    >
        <SplashScreen />
      <body className="dusk-backdrop flex min-h-screen flex-col bg-[#090b10] text-[#e6edf3] antialiased">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
        <footer className="border-t border-white/[0.07] bg-[#090b10]/70 py-5 text-center text-xs text-[#6e7681]">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6">
            <span>
              <strong className="font-semibold text-[#8b949e]">Duskdrop</strong> —
              быстрый обмен кодом с подсветкой синтаксиса
            </span>
            <span>Код исчезает автоматически по истечении срока жизни ссылки</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
