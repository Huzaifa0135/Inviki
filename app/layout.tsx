import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inviki — Write a prompt, get a complete video",
  description:
    "Inviki is a free prompt-to-video tool for everyone. Write a prompt in simple words and get a complete video with real clips, captions, voice and music. No credits, no watermark and no generation limit.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
