import "./globals.css";

import AdminAuthGuard from "@/components/AdminAuthGuard";

export const metadata = {
  title: "NagoMD Admin - Fashion E-commerce",
  description: "Admin panel for managing the NagoMD fashion store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <AdminAuthGuard>{children}</AdminAuthGuard>
      </body>
    </html>
  );
}
