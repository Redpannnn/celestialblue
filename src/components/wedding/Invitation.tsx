"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Volume2, VolumeX } from "lucide-react";
import { ASSET } from "@/lib/config";
import CoverSlide from "./CoverSlide";
import VideoSlide from "./VideoSlide";
import ImageSlide from "./ImageSlide";
import CountdownSlide from "./CountdownSlide";
import EventsSlide from "./EventsSlide";
import GiftGallerySlide from "./GiftGallerySlide";
import RsvpSlide from "./RsvpSlide";

/**
 * Alur undangan:
 *   Slide 1 (cover video amplop + nama tamu + tombol OPEN)
 *     → tekan OPEN: cover hilang permanen, musik mulai otomatis
 *     → Slide 2 dst. dinavigasi dengan SCROLL
 *   Slide 2  : video pembuka (SLIDE2.mp4)
 *   Slide 3  : gambar (SLIDE3.jpg)
 *   Slide 4  : The Groom & The Bride (SLIDE4.jpg)
 *   Slide 5  : Counting Days + countdown ke 10 Juli 2027 (SLIDE5.jpg)
 *   Slide 6  : Akad & Resepsi + tombol maps (SLIDE6.jpg)
 *   Slide 7  : Galery & Gift (wallpaper BG.jpg)
 *   Slide 8  : RSVP (wallpaper BG.jpg)
 *   Slide 9  : Penutup (CLOSING.jpg)
 */
export default function Invitation() {
  const searchParams = useSearchParams();
  const code = (searchParams.get("to") ?? "").trim();

  const [opened, setOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [musicIdx, setMusicIdx] = useState(0);
  const [resolvedName, setResolvedName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const literalName = code
    ? decodeURIComponent(code).replace(/\+/g, " ")
    : "Tamu Undangan";
  const guestName = resolvedName ?? literalName;

  // Resolusi nama tamu dari kode (?to=kode) lewat database
  useEffect(() => {
    if (!code) return;
    let alive = true;
    fetch(`/api/guests/lookup?code=${encodeURIComponent(code.toLowerCase())}`)
      .then((r) => r.json())
      .then((data: { name?: string | null }) => {
        if (alive) setResolvedName(data?.name ?? literalName);
      })
      .catch(() => {
        if (alive) setResolvedName(literalName);
      });
    return () => {
      alive = false;
    };
  }, [code, literalName]);

  // Kunci scroll selama cover masih tertutup
  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  /** OPEN → buang cover, play musik (di-trigger langsung dari gesture klik) */
  const handleOpen = () => {
    setOpened(true);
    window.scrollTo(0, 0);

    const audio = audioRef.current;
    if (audio) {
      audio.muted = false;
      audio.volume = 1;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsPlaying(true);
          })
          .catch((err) => {
            console.warn("Autoplay tertahan browser:", err);
            setIsPlaying(false);
          });
      }
    }
  };

  // Fallback jika sentuhan pertama tertahan kebijakan browser
  useEffect(() => {
    if (!opened || isPlaying) return;

    const unlockAudio = () => {
      const audio = audioRef.current;
      if (audio && audio.paused) {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => {});
      }
    };

    window.addEventListener("touchstart", unlockAudio, { once: true });
    window.addEventListener("click", unlockAudio, { once: true });

    return () => {
      window.removeEventListener("touchstart", unlockAudio);
      window.removeEventListener("click", unlockAudio);
    };
  }, [opened, isPlaying]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const currentMusicSrc =
    ASSET.music[Math.min(musicIdx, ASSET.music.length - 1)];

  return (
    <div className="min-h-svh w-full bg-[#d9e7f8]">
      {/* Elemen audio dengan fallback chain CDN -> RAW (ganti link di config.ts) */}
      <audio
        ref={audioRef}
        src={currentMusicSrc}
        loop
        preload="auto"
        playsInline
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setMusicIdx((i) => (i < ASSET.music.length - 1 ? i + 1 : i));
        }}
      />

      {!opened && <CoverSlide guestName={guestName} onOpen={handleOpen} />}

      {opened && (
        <main className="relative mx-auto w-full max-w-[480px] shadow-[0_0_50px_rgba(29,52,97,0.18)]">
          {/* Slide 2 — video pembuka */}
          <VideoSlide srcs={ASSET.hero} label="Video pembuka undangan" />

          {/* Slide 3 */}
          <ImageSlide srcs={ASSET.slide3} alt="Maestro & Farida" />

          {/* Slide 4 — The Groom & The Bride */}
          <ImageSlide srcs={ASSET.slide4} alt="The Groom & The Bride" />

          {/* Slide 5 — Counting Days + countdown */}
          <CountdownSlide />

          {/* Slide 6 — Akad & Resepsi + tombol maps */}
          <EventsSlide />

          {/* Slide 7 — Galery & Gift */}
          <GiftGallerySlide />

          {/* Slide 8 — RSVP */}
          <RsvpSlide guestName={guestName} />

          {/* Slide 9 — Penutup */}
          <ImageSlide
            srcs={ASSET.closing}
            alt="Penutup — terima kasih Maestro & Farida"
            eager
          />

          {/* Tombol melayang Play/Pause musik */}
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlaying ? "Matikan musik" : "Putar musik"}
            className="fixed bottom-5 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/75 bg-[#1d3461]/90 text-white shadow-lg backdrop-blur-md transition hover:opacity-90 active:scale-95"
          >
            {isPlaying ? (
              <Volume2 className="h-5 w-5 animate-pulse" aria-hidden />
            ) : (
              <VolumeX className="h-5 w-5" aria-hidden />
            )}
          </button>
        </main>
      )}
    </div>
  );
}
