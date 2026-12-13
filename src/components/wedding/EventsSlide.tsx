"use client";

import { MapPin } from "lucide-react";
import { ASSET, MAPS_BUTTONS } from "@/lib/config";
import SmartImage from "./SmartImage";

/**
 * Slide 6 — The Wedding (Akad Nikah & Resepsi).
 * Setiap acara punya tombol Google Maps yang dioverlay tepat
 * di bawah alamat masing-masing panel. Posisi tiap tombol diatur
 * dari MAPS_BUTTONS di src/lib/config.ts (topPct dari atas gambar).
 */
export default function EventsSlide() {
  return (
    <section
      className="@container relative w-full overflow-hidden bg-[#d9e7f8]"
      aria-label="Akad nikah dan resepsi"
    >
      <SmartImage
        srcs={ASSET.slide6}
        alt="Akad Nikah & Resepsi — Sabtu, 10 Juli 2027"
        className="block h-auto w-full select-none"
      />

      {MAPS_BUTTONS.map((btn) => (
        <a
          key={btn.label}
          href={btn.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={btn.label}
          style={{
            top: `${btn.topPct}%`,
            left: `${btn.leftPct}%`,
            transform: `translate(-50%, 0) scale(${btn.scale})`,
            transformOrigin: "center",
          }}
          className="absolute z-20 inline-flex items-center gap-[1.3cqw] whitespace-nowrap rounded-full bg-white/92 px-[3.6cqw] py-[1.3cqw] text-[2.4cqw] font-semibold tracking-wide text-[#1d3461] shadow-[0_6px_18px_rgba(29,52,97,0.35)] backdrop-blur-md transition hover:opacity-95 hover:shadow-[0_8px_24px_rgba(29,52,97,0.45)] active:scale-95"
        >
          <MapPin className="h-[2.7cqw] w-[2.7cqw]" aria-hidden />
          {btn.label}
        </a>
      ))}
    </section>
  );
}
