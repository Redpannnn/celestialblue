# Deploy Guide — Undangan Celestial Blue (Cloudflare Pages + Turso)

Panduan lengkap deploy project ini ke **Cloudflare Pages** (lewat dashboard,
terhubung GitHub) dengan database **Turso (libSQL)**.

Layer database **sama persis polanya dengan `github.com/Redpannnn/ariflathifa`**:
pakai `@libsql/client` langsung (bukan Prisma client) + self-healing migration
(`CREATE TABLE IF NOT EXISTS`), jadi **nggak perlu jalankan migrasi manual**
saat pindah ke Turso. Tabel `Guest` & `Rsvp` dibuat otomatis saat request
pertama masuk.

---

## 0. Ringkasan

```
undangan-celestial-blue/
├── src/                  # Aplikasi (9 slide + guest manager)
├── prisma/               # Cermin struktur tabel (tooling lokal saja)
├── .env.example          # Contoh environment variables
├── .nvmrc                # Node 22 (dipakai Pages build)
└── package.json          # Ada script `pages:build` untuk Pages CI
```

Deploy via dashboard Pages pakai:
- **Build command**: `npm run pages:build`
- **Build output directory**: `.open-next/assets`

Script `pages:build` otomatis:
1. `opennextjs-cloudflare build --skipWranglerConfigCheck` — build Next.js
2. Menyalin worker ke `.open-next/assets/_worker.js`
3. Membuat `.open-next/assets/_routes.json`
4. Membuat `wrangler.toml` (root) berisi
   `pages_build_output_dir = ".open-next/assets"` + `nodejs_compat`

## 1. Setup Turso

```bash
# Install CLI Turso (sekali saja)
curl -sSfL https://get.turso.com | sh

# Login
turso auth login

# Buat database (pilih region terdekat, cth: sin = Singapore)
turso db create undangan-celestial --location sin

# Ambil URL database
turso db show undangan-celestial --url
# contoh output: libsql://undangan-celestial-<org>.turso.io

# Buat token akses (simpan baik-baik)
turso db tokens create undangan-celestial
```

Tidak perlu buat tabel manual — `ensureTables()` di `src/lib/db.ts`
membuat tabel `Guest` & `Rsvp` otomatis saat request pertama.

## 2. Environment Variables

| Key | Value | Keterangan |
|---|---|---|
| `DATABASE_URL` | `libsql://...turso.io` | Kalau di-set → otomatis pakai Turso |
| `DATABASE_AUTH_TOKEN` | token dari `turso db tokens create` | Wajib untuk Turso remote |
| `NODE_VERSION` | `22` | Versi Node untuk build Pages (opsional tapi disarankan) |

- `DATABASE_URL` kosong / `file:...` → SQLite file lokal (`db/`), cocok buat
  development. Di serverless/Workers file ini ephemeral — production **wajib**
  set Turso.

## 3. Deploy lewat Dashboard Cloudflare Pages

### Langkah

1. Push repo ini ke GitHub (contoh: `Redpannnn/undangan-celestial-blue`).
2. Dashboard Cloudflare → **Workers & Pages** → **Create application** →
   tab **Pages** → **Connect to Git** → pilih repo.
3. Isi konfigurasi build:
   - **Project name**: `undangan-celestial-blue` (bebas)
   - **Production branch**: `main`
   - **Framework preset**: `Next.js`
   - **Build command**: `npm run pages:build`
   - **Build output directory**: `.open-next/assets`
4. Klik **+ Add variable** (Production & Preview), isi:
   - `DATABASE_URL` = `libsql://undangan-celestial-<org>.turso.io`
   - `DATABASE_AUTH_TOKEN` = `<token>`
   - `NODE_VERSION` = `22`
5. **Save and Deploy**. Build pertama ±2-4 menit.
6. Selesai — site live di `https://<project>.pages.dev`.
   Setiap `git push` ke `main` otomatis rebuild.

### Catatan penting

- `nodejs_compat` sudah di-set di `wrangler.toml` yang digenerate
  `pages:build` — dibutuhkan karena `src/lib/db.ts` mengimpor
  `node:fs`/`node:path` untuk mode file lokal. Di Pages jalur ini tidak
  pernah dieksekusi karena `DATABASE_URL` production pasti `libsql://`.
- Koneksi ke Turso dari Pages memakai HTTP — sudah didukung
  `@libsql/client` secara default.
- Kalau build gagal dengan error wrangler, pastikan **Build output
  directory** tepat `.open-next/assets` dan command-nya `npm run pages:build`
  (bukan `next build`).
- Cloudflare Pages **butuh env `DATABASE_URL`/`DATABASE_AUTH_TOKEN` di
  Production DAN Preview** kalau keduanya mau dipakai.

## 4. Setelah deploy

| Halaman | URL |
|---|---|
| Undangan | `https://<project>.pages.dev/` |
| Guest Manager | `https://<project>.pages.dev/?manage` |
| Link tamu | `https://<project>.pages.dev/?to=<kode-tamu>` |

Tambahkan custom domain di dashboard (Pages project → **Custom domains**)
kalau mau pakai domain sendiri — semua link tamu otomatis mengikuti
domain baru (link dibuat dari `window.location.origin`).

## 5. Asset

Semua aset dilayani dari **jsDelivr CDN** (repo `aset-memoraa`):
SLIDE1.mp4 (534KB), SLIDE2.mp4 (1.4MB), SLIDE3-6.jpg, BG.jpg, CLOSING.jpg,
galeri Maestro-Septi 5-9.jpg — semuanya jauh di bawah limit 20MB jsDelivr.

Urutan fallback tiap aset (lihat `src/lib/config.ts`):
**jsDelivr → raw GitHub** — kalau CDN gagal, otomatis coba sumber berikutnya.

## 6. Kustomisasi Cepat

| Yang mau diubah | File |
|---|---|
| Link musik | `src/lib/config.ts` → `ASSET.music` |
| Maps akad/resepsi | `src/lib/config.ts` → `WEDDING.*.mapsUrl` |
| Rekening hadiah | `src/lib/config.ts` → `GIFTS` |
| Target countdown | `src/lib/config.ts` → `WEDDING.akad.dateISO` |
| Posisi overlay cover/countdown/maps | `src/lib/config.ts` → `COVER_LAYOUT`, `COUNTDOWN_BOX`, `MAPS_BUTTONS` |
| Foto galeri | `src/lib/config.ts` → `ASSET.gallery` |

## 7. Tips Operasional

- **Free tier Turso** jauh lebih dari cukup (ratusan tamu + RSVP).
- Bulk add tamu: pakai "Tambah Cepat" di Guest Manager (satu baris = satu tamu).
- Bagikan link `/?to=<kode>` per tamu — nama tamu otomatis muncul di cover,
  dan nama itu juga jadi prefill form RSVP.
- Guest Manager saat ini terbuka untuk siapa saja yang tahu URL `/?manage`.
  Kalau mau lebih aman, bisa ditambah secret `ADMIN_PASSWORD` dan cek di
  `src/app/api/guests/route.ts`.
