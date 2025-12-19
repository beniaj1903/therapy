import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Therapy App",
  description: "A therapy management application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
