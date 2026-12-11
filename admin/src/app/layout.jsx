import "./globals.css";

import AdminAuthGuard from "@/components/AdminAuthGuard";
import AdminLayout from "@/components/layout/AdminLayout";

export const metadata = {
  title: "NagoMD Admin - Fashion E-commerce",
  description: "Admin panel for managing the NagoMD fashion store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-[#0D0F13] text-[#ECE8E0] antialiased">
        <AdminAuthGuard>
          <AdminLayout>{children}</AdminLayout>
        </AdminAuthGuard>
      </body>
    </html>
  );
}
