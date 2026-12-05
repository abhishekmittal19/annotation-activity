import "./globals.css";
import { Providers } from "@/components/shared/Providers";

export const metadata = {
  title: "AURORA | AI Annotation Operations Platform",
  description:
    "Production-grade enterprise AI-Powered Annotation Management Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#05050a] text-zinc-100 min-h-screen antialiased selection:bg-violet-500/30 selection:text-violet-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
