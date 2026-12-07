import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snapid · Passport Photo Studio",
  description:
    "Offline-first cross-platform desktop studio for passport & ID photos.",
  icons: {
    icon: "/brand-mark.png",
    shortcut: "/brand-mark.png",
    apple: "/brand-mark.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-[#090a0e] text-zinc-100">
        {children}
      </body>
    </html>
  );
}
