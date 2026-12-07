import "./globals.css";

// Minimal root layout
export const metadata = {
  title: "SWAP Admin - Fashion E-commerce",
  description: "Admin panel for managing the SWAP fashion store",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
