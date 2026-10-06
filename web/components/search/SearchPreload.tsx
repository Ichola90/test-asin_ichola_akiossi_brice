"use client";

import Image from "next/image";

interface SearchPreloadProps {
  message: string;
  scope?: "viewport" | "content";
}

export default function SearchPreload({
  message,
  scope = "viewport",
}: SearchPreloadProps) {
  return (
    <div
      className={`fixed right-0 z-[80] flex items-center justify-center bg-white px-6 ${
        scope === "content"
          ? "bottom-0 left-0 top-[64px] lg:top-[74px]"
          : "inset-0 min-h-screen"
      }`}
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="flex w-full max-w-[360px] flex-col items-center justify-center text-center">
        <Image
          src="/logo.svg"
          alt="AlloMonProf"
          width={190}
          height={34}
          className="h-[29px] w-[190px] object-contain"
          priority
        />

        <div className="mt-[28px] size-16 animate-spin rounded-full border-4 border-neutral-200 border-t-brand-purple" />

        <p className="mt-[14px] text-[12px] leading-[1.4] text-neutral-600">
          {message}
        </p>
      </div>
    </div>
  );
}
