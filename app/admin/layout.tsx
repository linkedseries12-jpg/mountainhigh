import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Toaster } from "@/components/admin/ui/sonner";
import "./admin.css";

// Root layout for the admin. It is separate from the public site's root
// layout (app/(site)/layout.tsx), so neither one's styles reach the other.

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "Admin · Mountain High", template: "%s · Mountain High admin" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
