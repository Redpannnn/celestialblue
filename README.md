# Undangan Celestial Blue — The Wedding of Maestro & Farida

Undangan pernikahan digital **Maestro & Farida — Sabtu, 10 Juli 2027**.
Tema: **Celestial Blue** (aset dari repo `aset-memoraa/CELESTIAL-BLUE`).

Next.js 16 + TypeScript + Tailwind v4 · Database **Turso (libSQL)** ·
Deploy **Cloudflare Pages** (OpenNext) — pola sama dengan
`github.com/Redpannnn/ariflathifa`.

---

## Alur Undangan (9 Slide)

| # | Isi | Interaksi |
|---|---|---|
| 1 | **Cover** — video amplop `SLIDE1.mp4` | Nama tamu di bawah "Kepada Yth." + tombol **OPEN** di bawah amplop. Begitu dibuka, cover **tidak muncul lagi** |
| 2 | Video pembuka `SLIDE2.mp4` | **Musik otomatis nyala** saat OPEN ditekan |
| 3 | `SLIDE3.jpg` | scroll |
| 4 | `SLIDE4.jpg` — The Groom & The Bride | scroll |
| 5 | `SLIDE5.jpg` — Counting Days | **Countdown hari/jam/menit/detik → 10 Juli 2027** di dalam kotak atas |
| 6 | `SLIDE6.jpg` — Akad & Resepsi | Tombol **Lokasi Akad** & **Lokasi Resepsi** di bawah masing-masing alamat |
| 7 | **Galery & Gift** (wallpaper `BG.jpg`) | 5 foto prewedding + kartu hadiah |
| 8 | **RSVP** (wallpaper `BG.jpg`) | Form kehadiran + ucapan & doa (nama terisi otomatis dari link tamu) |
| 9 | `CLOSING.jpg` | Penutup |

Slide 2–9 cukup **di-scroll** ke bawah.

## Fitur

- **Nama tamu otomatis** — bagikan link `https://<domain>/?to=<kode-tamu>`,
  nama tamu ter-resolve dari database dan tampil di cover + prefill RSVP.
- **Guest Manager** — buka `https://<domain>/?manage`:
  tambah tamu (satu-satu / cepat satu-baris-satu-tamu), edit, hapus,
  salin link undangan, statistik, dan daftar RSVP & ucapan.
- **Database self-healing** — tabel `Guest` & `Rsvp` dibuat otomatis
  saat request pertama. **Tidak perlu jalankan migrasi manual.**
- Fallback aset: jsDelivr → raw GitHub (kalau CDN kena rate-limit).

## Jalankan Lokal

```bash
npm install
npm run dev        # → http://localhost:3000
```

Tanpa `DATABASE_URL` → otomatis pakai SQLite file di `./db/` (cocok untuk
development). Guest manager & RSVP langsung bisa dicoba.

## Setup Turso

```bash
# 1. Install CLI (sekali saja)
curl -sSfL https://get.turso.com | sh
turso auth login

# 2. Buat database (sin = Singapore, terdekat dari Indonesia)
turso db create undangan-celestial --location sin

# 3. Ambil URL & token
turso db show undangan-celestial --url
# → libsql://undangan-celestial-<org>.turso.io
turso db tokens create undangan-celestial
```

Masukkan dua nilai itu ke `.env` (lihat `.env.example`) untuk testing lokal
terhubung Turso, dan ke **Cloudflare Pages → Settings → Environment
variables** untuk production.

## Deploy ke Cloudflare Pages (lewat Dashboard)

Project ini sudah termasuk script `pages:build` yang mengubah hasil build
Next.js (OpenNext) menjadi format **Cloudflare Pages** (`_worker.js` +
`_routes.json` + `wrangler.toml` otomatis).

1. **Push repo ini ke GitHub** (kalau belum).
2. Buka [dash.cloudflare.com](https://dash.cloudflare.com) →
   **Workers & Pages → Create application → Pages → Connect to Git**.
3. Pilih repo ini, lalu set konfigurasi build:
   | Setting | Value |
   |---|---|
   | Framework preset | `Next.js` |
   | Build command | `npm run pages:build` |
   | Build output directory | `.open-next/assets` |
4. **Environment variables** (production & preview):
   | Nama | Value |
   |---|---|
   | `DATABASE_URL` | `libsql://undangan-celestial-<org>.turso.io` |
   | `DATABASE_AUTH_TOKEN` | token dari `turso db tokens create` |
   | `NODE_VERSION` | `22` |
5. **Save and Deploy.** Build pertama ±2-4 menit.
6. Setelah jadi, setiap `git push` otomatis rebuild.

Detail lengkap + troubleshooting ada di [DEPLOY-CLOUDFLARE.md](./DEPLOY-CLOUDFLARE.md).

## Kustomisasi Cepat

| Yang mau diubah | File |
|---|---|
| **Link musik** (play otomatis saat OPEN) | `src/lib/config.ts` → `ASSET.music` |
| **Link Google Maps** akad & resepsi | `src/lib/config.ts` → `WEDDING.akad.mapsUrl` & `WEDDING.resepsi.mapsUrl` (atau `MAPS_BUTTONS`) |
| **Rekening hadiah** + alamat kirim kado | `src/lib/config.ts` → `GIFTS`, `GIFT_ADDRESS` |
| Target countdown (10 Juli 2027) | `src/lib/config.ts` → `WEDDING.akad.dateISO` |
| Posisi nama tamu & tombol OPEN di cover | `src/lib/config.ts` → `COVER_LAYOUT` |
| Posisi kotak countdown di SLIDE5 | `src/lib/config.ts` → `COUNTDOWN_BOX` |
| Posisi tombol maps di SLIDE6 | `src/lib/config.ts` → `MAPS_BUTTONS` |
| Foto galeri | `src/lib/config.ts` → `ASSET.gallery` |

Ubah → commit → push → Cloudflare Pages otomatis rebuild.

## Struktur Project

```
├── src/
│   ├── app/
│   │   ├── page.tsx                  # entry undangan & guest manager
│   │   ├── layout.tsx                # metadata + font
│   │   └── api/
│   │       ├── guests/route.ts       # CRUD tamu (GET/POST/PUT/DELETE)
│   │       ├── guests/lookup/route.ts# resolve nama dari kode ?to=
│   │       └── rsvp/route.ts         # GET/POST RSVP & ucapan
│   ├── lib/
│   │   ├── config.ts                 # ★ SEMUA pengaturan ada di sini
│   │   └── db.ts                     # @libsql/client + self-healing tables
│   └── components/wedding/           # 9 slide + guest manager
├── prisma/schema.prisma              # cermin struktur tabel (tooling saja)
├── DEPLOY-CLOUDFLARE.md              # panduan deploy lengkap
└── .env.example
```

## Database (Turso / libSQL)

Runtime **tidak** memakai Prisma client — langsung `@libsql/client`
(`src/lib/db.ts`) supaya kompatibel dengan Cloudflare Workers/Pages.
`prisma/schema.prisma` hanya cermin struktur kalau mau pakai Prisma Studio
untuk melihat data secara lokal.

| Tabel | Kolom |
|---|---|
| `Guest` | id, code (unique), name, createdAt |
| `Rsvp` | id, name, attendance (`hadir`/`tidak`/`ragu`), count, message, createdAt |

Made with 💙 by Memoraa
