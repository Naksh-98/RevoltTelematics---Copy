import type { Metadata } from "next";
import { JetBrains_Mono, Poppins } from "next/font/google";
import { sidebarScript } from "@/lib/sidebar-state";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Revolt Telematics",
    template: "%s · Revolt Telematics",
  },
  description:
    "IoT vehicle telematics console: fleet diagnostics, OTA actions, alert rules and CAN DBC parsing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: sidebarScript }} />
        {/* Material Symbols icon font (Stitch designs use it for every icon).
            display=block avoids flashing ligature names like "speed" before the font loads. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
        />
      </head>
      <body className="bg-surface text-on-surface">{children}</body>
    </html>
  );
}
