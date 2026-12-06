import "./globals.css";

import Navbar from "@/components/Navbar";

// Minimal root layout that wraps children with navbar
export const metadata = {
  title: "SWAP Admin - Fashion E-commerce",
  description: "Admin panel for managing the SWAP fashion store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
