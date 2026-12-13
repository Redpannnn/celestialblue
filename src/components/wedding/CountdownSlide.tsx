"use client";

import { ASSET, COUNTDOWN_BOX, WEDDING } from "@/lib/config";
import { useCountdown } from "./useCountdown";
import SmartImage from "./SmartImage";

/**
 * Slide 5 — Counting Days.
 * Angka countdown (Hari / Jam / Menit / Detik) dioverlay DI DALAM
 * frame ornamen bagian ATAS gambar SLIDE5.jpg — menghitung mundur
 * ke Sabtu, 10 Juli 2027.
 * Posisi kotak diatur dari COUNTDOWN_BOX di src/lib/config.ts.
 */
export default function CountdownSlide() {
  const t = useCountdown(WEDDING.akad.dateISO);
  const { bottomPct, leftPct, widthPct, scale } = COUNTDOWN_BOX;

  const items = [
    { label: "Hari", value: t.d },
    { label: "Jam", value: t.h },
    { label: "Menit", value: t.m },
    { label: "Detik", value: t.s },
  ];

  return (
    <section
      className="@container relative w-full overflow-hidden bg-[#d9e7f8]"
      aria-label={`Countdown menuju pernikahan ${WEDDING.akad.dateLabel}`}
    >
      <SmartImage
        srcs={ASSET.slide5}
        alt={`Counting Days — ${WEDDING.akad.dateLabel}`}
        className="block h-auto w-full select-none"
      />

      {/* Kotak countdown proporsional di dalam frame atas */}
      <div
        style={{
          bottom: `${bottomPct}%`,
          left: `${leftPct}%`,
          width: `${widthPct}%`,
          transform: `translateX(-50%) scale(${scale})`,
          transformOrigin: "bottom center",
        }}
        className="absolute z-10"
      >
        <div className="grid grid-cols-4 gap-[2.4cqw]">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col items-center justify-center rounded-[3cqw] border border-white/80 bg-white/85 py-[3.2cqw] shadow-[0_6px_20px_rgba(29,52,97,0.18)] backdrop-blur-md"
            >
              <span className="font-elegant text-[7.2cqw] font-bold leading-tight tabular-nums text-[#1d3461]">
                {String(item.value).padStart(2, "0")}
              </span>
              <span className="mt-[0.5cqw] text-[2.7cqw] font-medium tracking-wide text-[#3a5a8c]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
