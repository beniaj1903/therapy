import type { Metadata } from "next";
import { Navigation } from "@/components/navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nena's Therapy",
  description: "A therapy management application",
  icons: {
    icon: [
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: [
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased min-h-screen bg-background relative">
        {/* Imagen de fondo fija */}
        <div
          className="fixed inset-0 bg-contain bg-center opacity-40 pointer-events-none z-0"
          style={{ backgroundImage: 'url(/background.png)' }}
        />

        {/* Contenido de la aplicación */}
        <div className="relative z-10">
          <Navigation />
          <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
