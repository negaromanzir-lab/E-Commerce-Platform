import "./globals.css";

import { CartProvider } from "@/CartContext";
import Navbar from "@/components/Navbar";
import { RootLayoutStyles } from "@/app/styles/dummyStyles";

// Minimal root layout that wraps children with provider and navbar
export const metadata = {
  title: "NagoMD - Fashion E-commerce",
  description: "Style sharper. Checkout faster.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={RootLayoutStyles.body}>
        <CartProvider>
          <Navbar />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}
