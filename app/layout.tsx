import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pendaftaran Ulang Pelatihan | BPVP Banda Aceh",
  description:
    "Formulir pendaftaran ulang resmi peserta pelatihan vokasi BPVP Banda Aceh.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={poppins.variable}>
      <body className="min-h-screen bg-[#f4f6f9] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
