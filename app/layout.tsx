import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXO — Gestão Jurídica Inteligente",
  description: "Plataforma de gestão jurídica com portal do cliente e jurimetria",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-slate-950 text-slate-100">{children}</body>
    </html>
  );
}
