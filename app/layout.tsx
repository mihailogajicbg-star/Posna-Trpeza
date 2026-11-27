import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Posna trpeza | Recepti, kalendar i planer",
  description: "Posni recepti, pravoslavni kalendar posta i nedeljni planer obroka.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Posna trpeza", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#70272d" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="sr-Latn"><body>{children}</body></html>;
}
