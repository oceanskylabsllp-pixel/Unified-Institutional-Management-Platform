import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OceanSky Campus | Institutional Management",
  description: "Unified institutional management platform by OceanSky Labs."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}