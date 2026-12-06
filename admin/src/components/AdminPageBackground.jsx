"use client";

import { useEffect, useState } from "react";

import { X } from "lucide-react";

export default function AdminPageBackground({ children }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 z-[5] bg-ink/80 backdrop-blur-md pointer-events-none">
      {children}
    </div>
  );
}
