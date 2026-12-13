"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Gift,
  MapPin,
  Wallet,
} from "lucide-react";
import { ASSET, GIFTS, GIFT_ADDRESS } from "@/lib/config";
import SmartImage from "./SmartImage";

/**
 * Slide 7 — Galery & Gift (wallpaper BG.jpg).
 * Galeri foto prewedding (preview utama + thumbnail) + kartu hadiah
 * dengan tombol buka/tutup isi hadiah & salin nomor rekening.
 */
export default function GiftGallerySlide() {
  const [showGift, setShowGift] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const gallery = ASSET.gallery ?? [];
  const hasGifts = GIFTS.length > 0;
  const hasAddress = GIFT_ADDRESS.trim().length > 0;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} disalin`, { description: text });
    } catch {
      toast.error(`Gagal menyalin ${label.toLowerCase()}`, { description: text });
    }
  };

  return (
    <section
      className="relative min-h-svh w-full overflow-hidden bg-[#a8c4e4]"
      aria-label="Galeri dan hadiah"
    >
      {/* Wallpaper */}
      <SmartImage
        srcs={ASSET.bg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-white/10" aria-hidden />

      <div className="relative z-10 mx-auto w-full max-w-[440px] space-y-14 px-5 py-16">
        {/* ── Galeri ── */}
        {gallery.length > 0 && (
          <div>
            <h2 className="text-center font-script text-4xl text-[#1d3461] drop-shadow-sm">
              Our Gallery
            </h2>
            <p className="mt-1 text-center font-elegant text-sm italic text-[#1d3461]/85">
              Momen bahagia yang telah kami lalui
            </p>

            {/* Preview Besar */}
            <div className="relative mt-6 overflow-hidden rounded-3xl border-[3px] border-white bg-white/40 shadow-[0_12px_32px_rgba(29,52,97,0.35)] backdrop-blur-sm">
              <SmartImage
                srcs={gallery[activeIndex]}
                alt={`Galeri prewedding Maestro & Farida ${activeIndex + 1}`}
                className="block max-h-[420px] w-full object-contain transition-all duration-300"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Foto sebelumnya"
                    className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1d3461] shadow transition hover:bg-white active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Foto berikutnya"
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-[#1d3461] shadow transition hover:bg-white active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {gallery.length > 1 && (
              <div className="mt-3.5 grid grid-cols-5 gap-2">
                {gallery.map((srcs, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <button
                      key={srcs[0]}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      aria-label={`Lihat foto ${i + 1}`}
                      className={`overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                        isActive
                          ? "scale-[1.03] border-[#1d3461] ring-2 ring-[#1d3461]/30"
                          : "border-white/80 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <SmartImage
                        srcs={srcs}
                        alt={`Thumbnail ${i + 1}`}
                        className="block aspect-[3/4] h-auto w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Hadiah ── */}
        {(hasGifts || hasAddress) && (
          <div className="rounded-[3rem] border border-white/70 bg-white/85 px-7 py-10 text-center shadow-[0_20px_60px_rgba(29,52,97,0.35)] backdrop-blur-md">
            <h2 className="font-script text-4xl text-[#1d3461]">
              Wedding Gift
            </h2>

            {hasGifts && (
              <button
                onClick={() => setShowGift((v) => !v)}
                aria-expanded={showGift}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#1d3461] px-7 py-2.5 text-sm font-medium text-white shadow-lg transition hover:opacity-90 active:scale-95"
              >
                {showGift ? (
                  <EyeOff className="h-4 w-4" aria-hidden />
                ) : (
                  <Gift className="h-4 w-4" aria-hidden />
                )}
                {showGift ? "Tutup Hadiah" : "Lihat Hadiah"}
              </button>
            )}

            {showGift && (
              <div className="animate-fade-in mt-6 space-y-4 text-left">
                {GIFTS.map((gift) => (
                  <div
                    key={`${gift.bank}-${gift.account}`}
                    className="rounded-2xl border border-[#1d3461]/15 bg-white/95 p-4 shadow-sm"
                  >
                    <p className="flex items-center gap-2 font-elegant font-semibold text-[#1d3461]">
                      <Wallet className="h-4 w-4" aria-hidden />
                      {gift.bank}
                    </p>
                    <p className="mt-0.5 text-xs text-[#3a5a8c]">
                      a.n. {gift.holder}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <p className="font-mono text-sm tracking-wider text-[#1d3461]">
                        {gift.account}
                      </p>
                      <button
                        onClick={() => copyText(gift.account, `Nomor ${gift.bank}`)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#1d3461]/30 px-3 text-xs font-medium text-[#1d3461] transition hover:bg-[#1d3461] hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                        Salin
                      </button>
                    </div>
                  </div>
                ))}

                {hasAddress && (
                  <div className="rounded-2xl border border-[#1d3461]/15 bg-white/95 p-4 shadow-sm">
                    <p className="flex items-center gap-2 font-elegant font-semibold text-[#1d3461]">
                      <MapPin className="h-4 w-4" aria-hidden />
                      Kirim Kado Fisik
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#3a5a8c]">
                      {GIFT_ADDRESS}
                    </p>
                    <button
                      onClick={() => copyText(GIFT_ADDRESS, "Alamat")}
                      className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#1d3461]/30 px-3 text-xs font-medium text-[#1d3461] transition hover:bg-[#1d3461] hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden />
                      Salin Alamat
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
