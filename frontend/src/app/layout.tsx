import type { Metadata } from "next";
import { Sora, Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "HireSense AI – Resume Screening",
  description: "Rank, compare and shortlist resumes against a job description.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${sora.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
