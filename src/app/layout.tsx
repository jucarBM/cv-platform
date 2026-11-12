import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "CV Studio — Tu espacio profesional",
  description: "Crea, edita y exporta tus CV bilingües. Tu biblioteca profesional, guardada en tu navegador.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className="font-sans antialiased bg-white text-slate-900"
      >
        {children}
      </body>
    </html>
  );
}
