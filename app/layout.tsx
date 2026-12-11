
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CareerFlow | Your Career, Simplified",
    template: "%s | CareerFlow",
  },

  description:
    "CareerFlow is a modern career management platform designed to help you track job applications, manage interviews, organize your recruitment pipeline and discover career insights.",

  applicationName: "CareerFlow",

  keywords: [
    "CareerFlow",
    "Job Application Tracker",
    "Career Management",
    "Interview Tracker",
    "Job Search Dashboard",
    "Career Analytics",
    "Recruitment Pipeline",
    "Job Search Organizer",
  ],

  authors: [
    {
      name: "Adithya Nandan",
    },
  ],

  creator: "Adithya Nandan",

  publisher: "CareerFlow",

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "CareerFlow | Your Career, Simplified",
    description:
      "Your personal workspace for managing job applications, interviews and career insights.",
    siteName: "CareerFlow",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "CareerFlow | Your Career, Simplified",
    description:
      "Take control of your job search with a smarter career management workspace.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
