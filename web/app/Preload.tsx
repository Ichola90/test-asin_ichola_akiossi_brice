// Preload.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function Preload({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <svg
              className="absolute inset-0 h-16 w-16 animate-spin"
              viewBox="0 0 50 50"
            >
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="rgb(0 107 63 / 0.15)"
                strokeWidth="4"
              />
              <circle
                cx="25"
                cy="25"
                r="20"
                fill="none"
                stroke="#006b3f"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="31.4 94.2"
              />
            </svg>
            <Image
              src="/icon.svg"
              alt="Chargement de la plateforme"
              width={28}
              height={28}
              className="relative"
            />
          </div>
        </div>
      )}
      <div className={isLoading ? "hidden" : "contents"}>{children}</div>
    </>
  );
}
