/**
 * ─────────────────────────────────────────────────────────────────
 *  KONFIGURASI UTAMA — Undangan Celestial Blue
 *  The Wedding of Maestro & Farida — Sabtu, 10 Juli 2027
 * ─────────────────────────────────────────────────────────────────
 *  Semua yang sering diganti (musik, link maps, rekening hadiah,
 *  posisi overlay) ada di file ini. Ubah → push → Cloudflare Pages
 *  otomatis rebuild.
 */

const CDN =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/CELESTIAL-BLUE";
const RAW =
  "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/CELESTIAL-BLUE";

const CDN_G = "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main";
const RAW_G = "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main";

export const ASSET = {
  /** Slide 1 — cover amplop (VIDEO) */
  cover: [`${CDN}/SLIDE1.mp4`, `${RAW}/SLIDE1.mp4`],

  /** Slide 2 — video pembuka (otomatis jalan + musik nyala saat OPEN) */
  hero: [`${CDN}/SLIDE2.mp4`, `${RAW}/SLIDE2.mp4`],

  /** Slide 3 — gambar */
  slide3: [`${CDN}/SLIDE3.jpg`, `${RAW}/SLIDE3.jpg`],

  /** Slide 4 — The Groom & The Bride */
  slide4: [`${CDN}/SLIDE4.jpg`, `${RAW}/SLIDE4.jpg`],

  /** Slide 5 — Counting Days (countdown dioverlay di kotak atas) */
  slide5: [`${CDN}/SLIDE5.jpg`, `${RAW}/SLIDE5.jpg`],

  /** Slide 6 — The Wedding (akad & resepsi + tombol maps) */
  slide6: [`${CDN}/SLIDE6.jpg`, `${RAW}/SLIDE6.jpg`],

  /** Wallpaper slide Galery-Gift & RSVP */
  bg: [`${CDN}/BG.jpg`, `${RAW}/BG.jpg`],

  /** Slide 9 — penutup */
  closing: [`${CDN}/CLOSING.jpg`, `${RAW}/CLOSING.jpg`],

  /**
   * GANTI DI SINI — link musik latar (mulai otomatis saat tamu tekan OPEN).
   * Saat ini contoh: ramysabry.mp3 dari repo aset-memoraa.
   * Tinggal tukar dengan link mp3 yang lu mau (jsDelivr / hosting lain).
   */
  music: [
    `${CDN_G}/ARIF-LATHIFA/ramysabry.mp3`,
    `${RAW_G}/ARIF-LATHIFA/ramysabry.mp3`,
  ],

  /** Slide 7 — foto galeri (Maestro-Septi). Tambah/hapus bebas. */
  gallery: [
    [`${CDN_G}/Maestro-Septi/5.jpg`, `${RAW_G}/Maestro-Septi/5.jpg`],
    [`${CDN_G}/Maestro-Septi/6.jpg`, `${RAW_G}/Maestro-Septi/6.jpg`],
    [`${CDN_G}/Maestro-Septi/7.jpg`, `${RAW_G}/Maestro-Septi/7.jpg`],
    [`${CDN_G}/Maestro-Septi/8.jpg`, `${RAW_G}/Maestro-Septi/8.jpg`],
    [`${CDN_G}/Maestro-Septi/9.jpg`, `${RAW_G}/Maestro-Septi/9.jpg`],
  ],
} as const;

export const WEDDING = {
  couple: "Maestro & Farida",
  groomFull: "Maestro Ade Pratama",
  brideFull: "Farida Septiani",

  /** Target countdown (Slide 5) — 10 Juli 2027, pukul 08.00 WIB */
  akad: {
    dateISO: "2027-07-10T08:00:00+07:00",
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 08.00 - 09.00",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
    /** GANTI: link Google Maps akad (sementara maps bebas) */
    mapsUrl: "https://maps.google.com/?q=Bojonegoro",
  },
  resepsi: {
    dateLabel: "Sabtu, 10 Juli 2027",
    timeLabel: "Pukul 08.00 - 09.00",
    venue: "Rumah Mempelai Wanita",
    address:
      "Jl. Supriyadi, RT 10, RW 02, Ds. Margoagung, Kec. Sumberrejo, Kab. Bojonegoro, Jawa Timur",
    /** GANTI: link Google Maps resepsi (sementara maps bebas) */
    mapsUrl: "https://maps.google.com/?q=Bojonegoro",
  },
};

/** Alias tanggal countdown */
export const WEDDING_DATE = WEDDING.akad.dateISO;

/**
 * Posisi overlay di Slide 1 (video cover 1080x1920).
 * Semua dalam persen dari TINGGI media yang tampil.
 * Di video: amplop+tassel berakhir ±74.7%, teks "Kepada Yth."
 * "Bapak/ Ibu/ Saudara/i :" di ±84.7%..87.3%.
 *   nameTopPct   → posisi atas nama tamu (di bawah teks "Kepada Yth.")
 *   buttonTopPct → posisi atas tombol OPEN (di bawah gambar amplop)
 */
export const COVER_LAYOUT = {
  natW: 1080,
  natH: 1920,
  nameTopPct: 0.885,
  buttonTopPct: 0.655,
};

/**
 * Posisi kotak countdown (Hari/Jam/Menit/Detik) di dalam
 * frame ornamen bagian ATAS gambar SLIDE5.jpg (1080x1920).
 * Interior bersih frame: y ±17%..34.5%, x ±15%..83%.
 *   bottomPct → jarak kotak dari BAWAH gambar (%)
 *   leftPct   → posisi horizontal (%), 50 = tengah
 *   widthPct  → lebar total deretan 4 kotak (%)
 *   scale     → skala keseluruhan (1 = normal)
 */
export const COUNTDOWN_BOX = {
  bottomPct: 68.4,
  leftPct: 50,
  widthPct: 62,
  scale: 1,
};

/**
 * Tombol Google Maps di Slide 6 — masing-masing acara.
 * Alamat akad berakhir ±40.5% (panel dalam sampai ±46%),
 * alamat resepsi berakhir ±84% (panel dalam sampai ±88.5%).
 *   topPct → posisi ATAS tombol dari atas gambar (%)
 */
export const MAPS_BUTTONS = [
  {
    label: "Lokasi Akad",
    topPct: 41.7,
    leftPct: 50,
    scale: 1,
    mapsUrl: WEDDING.akad.mapsUrl,
  },
  {
    label: "Lokasi Resepsi",
    topPct: 84.7,
    leftPct: 50,
    scale: 1,
    mapsUrl: WEDDING.resepsi.mapsUrl,
  },
];

/**
 * Hadiah — GANTI dengan rekening yang benar.
 * Kalau array dikosongkan [], kartu hadiah otomatis disembunyikan.
 */
export const GIFTS: { bank: string; account: string; holder: string }[] = [
  { bank: "BCA", account: "0000000000", holder: "Maestro Ade Pratama" },
  { bank: "DANA", account: "0000000000", holder: "Farida Septiani" },
];

/** Alamat kirim kado fisik (opsional). Kosongkan "" untuk sembunyikan kartu. */
export const GIFT_ADDRESS = "";
