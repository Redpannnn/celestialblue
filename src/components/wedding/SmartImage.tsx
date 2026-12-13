"use client";

import { useState } from "react";

type SmartImageProps = {
  /** Daftar sumber gambar — kalau gagal load, otomatis coba sumber berikutnya. */
  srcs: readonly string[];
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
  eager?: boolean;
  /** Dipanggil sekali saat gambar pertama berhasil tampil. */
  onLoaded?: () => void;
};

/**
 * Image dengan fallback chain: jsDelivr → raw GitHub.
 * Kalau CDN diblok/rate-limit, otomatis pindah ke sumber berikutnya.
 */
export default function SmartImage({
  srcs,
  alt = "",
  className = "",
  style,
  eager = false,
  onLoaded,
}: SmartImageProps) {
  const [idx, setIdx] = useState(0);
  const src = srcs[Math.min(idx, srcs.length - 1)];

  if (!srcs || srcs.length === 0) return null;

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onLoad={onLoaded}
      onError={() => {
        setIdx((i) => (i < srcs.length - 1 ? i + 1 : i));
      }}
    />
  );
}
