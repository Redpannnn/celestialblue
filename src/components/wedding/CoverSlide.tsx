"use client";

import { useState, useEffect } from "react";
import { MailOpen } from "lucide-react";
import { ASSET, COVER_LAYOUT } from "@/lib/config";
import { useCoverRect } from "./useCoverRect";

type CoverSlideProps = {
  guestName: string;
  onOpen: () => void;
};

/**
 * Slide 1 — Cover undangan (latar VIDEO amplop SLIDE1.mp4).
 * • Nama tamu tepat di bawah teks "Kepada Yth. Bapak/Ibu/Saudara/i:"
 * • Tombol OPEN di bawah gambar amplop → masuk ke Slide 2.
 * Begitu dibuka, cover ini DIHAPUS dari tampilan (tidak muncul lagi)
 * sampai tamu reload halaman.
 */
export default function CoverSlide({ guestName, onOpen }: CoverSlideProps) {
  const { ref, rect } = useCoverRect(
    COVER_LAYOUT.natW,
    COVER_LAYOUT.natH,
    "auto"
  );

  const [srcIdx, setSrcIdx] = useState(0);
  const currentSrc = ASSET.cover[Math.min(srcIdx, ASSET.cover.length - 1)];

  // Posisi overlay mengikuti koordinat media (persen dari tinggi tampil)
  const nameTop = COVER_LAYOUT.nameTopPct * rect.dispH - rect.offY;
  const buttonTop = COVER_LAYOUT.buttonTopPct * rect.dispH - rect.offY;
  const nameSize = Math.max(24, Math.round(58 * rect.scale));

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[80] overflow-hidden bg-[#d9e7f8]"
      role="dialog"
      aria-label="Cover undangan"
    >
      <video
        key={currentSrc}
        src={currentSrc}
        onError={() => {
          if (srcIdx < ASSET.cover.length - 1) {
            setSrcIdx((prev) => prev + 1);
          }
        }}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="pointer-events-none absolute left-1/2 top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 select-none object-cover"
        style={{ width: rect.dispW, height: rect.dispH }}
      />

      {/* Nama tamu — persis di bawah "Kepada Yth. Bapak/Ibu/Saudara/i:" */}
      <div
        className="absolute inset-x-0 z-10 px-10 text-center"
        style={{ top: nameTop }}
      >
        <span
          className="block break-words font-script leading-snug text-[#1d3461]"
          style={{ fontSize: nameSize, textShadow: "0 1px 8px rgba(255,255,255,0.9)" }}
        >
          {guestName}
        </span>
      </div>

      {/* Tombol OPEN — di bawah gambar amplop */}
      <div
        className="absolute inset-x-0 z-10 flex justify-center"
        style={{ top: buttonTop }}
      >
        <button
          onClick={onOpen}
          className="animate-soft-pulse flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1d3461] px-6 py-2.5 text-[11px] font-medium tracking-[0.25em] text-white shadow-[0_8px_24px_rgba(29,52,97,0.45)] transition-transform hover:scale-105 active:scale-95"
        >
          <MailOpen className="h-3.5 w-3.5" aria-hidden />
          OPEN
        </button>
      </div>
    </div>
  );
}
