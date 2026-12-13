"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  HelpCircle,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { WEDDING } from "@/lib/config";

type Guest = { id: string; code: string; name: string; createdAt: string };
type Rsvp = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string | null;
  createdAt: string;
};

const ATTENDANCE_BADGE: Record<string, { label: string; className: string }> = {
  hadir: { label: "Hadir", className: "bg-[#1d3461] text-white" },
  tidak: { label: "Tidak Hadir", className: "bg-[#8b5e52]/15 text-[#8b5e52]" },
  ragu: { label: "Masih Ragu", className: "bg-[#a9834b]/15 text-[#a9834b]" },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const inputCls =
  "w-full rounded-xl border border-[#1d3461]/25 bg-white px-3.5 py-2.5 text-sm text-[#1d3461] shadow-sm outline-none transition focus:border-[#1d3461]/60 focus:ring-2 focus:ring-[#1d3461]/25";

/**
 * Guest Manager — panel admin buat atur nama tamu & lihat RSVP.
 * Diakses lewat /?manage (satu route dengan undangan).
 *
 * • Tambah tamu satu-satu (opsional custom kode)
 * • Tambah cepat: satu baris = satu tamu
 * • Salin link undangan per tamu  → /?to=<kode>
 * • Edit / hapus tamu
 * • Lihat semua RSVP & ucapan
 */
export default function GuestManager() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);

  // Form tambah
  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [adding, setAdding] = useState(false);

  // Search & edit
  const [query, setQuery] = useState("");
  const [editGuest, setEditGuest] = useState<Guest | null>(null);
  const [editName, setEditName] = useState("");
  const [editCode, setEditCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchGuests = useCallback(async () => {
    try {
      const res = await fetch("/api/guests", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setGuests(data.rows as Guest[]);
    } catch {
      toast.error("Gagal memuat daftar tamu");
    }
  }, []);

  const fetchRsvps = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data?.ok) setRsvps(data.rows as Rsvp[]);
    } catch {
      toast.error("Gagal memuat RSVP");
    }
  }, []);

  useEffect(() => {
    Promise.all([fetchGuests(), fetchRsvps()]).finally(() =>
      setLoading(false)
    );
  }, [fetchGuests, fetchRsvps]);

  const filteredGuests = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
  }, [guests, query]);

  const stats = useMemo(() => {
    const hadir = rsvps.filter((r) => r.attendance === "hadir");
    return {
      totalGuests: guests.length,
      hadirCount: hadir.length,
      hadirPax: hadir.reduce((sum, r) => sum + r.count, 0),
      tidakCount: rsvps.filter((r) => r.attendance === "tidak").length,
      raguCount: rsvps.filter((r) => r.attendance === "ragu").length,
    };
  }, [guests, rsvps]);

  const addGuest = async () => {
    const name = newName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, code: newCode.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success("Tamu ditambahkan", {
        description: `${name} — /?to=${data.guest.code}`,
      });
      setNewName("");
      setNewCode("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const addBulk = async () => {
    const names = bulkText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) {
      toast.error("Tulis minimal satu nama (satu baris = satu tamu)");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: names.map((name) => ({ name })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok)
        throw new Error(data?.error ?? "Gagal tambah tamu");
      toast.success(`${data.added} tamu ditambahkan`, {
        description: data.errors?.length
          ? `Dilewati: ${data.errors.join(", ")}`
          : "Semua link undangan siap dibagikan",
      });
      setBulkText("");
      fetchGuests();
    } catch (err) {
      toast.error("Gagal tambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setAdding(false);
    }
  };

  const openEdit = (g: Guest) => {
    setEditGuest(g);
    setEditName(g.name);
    setEditCode(g.code);
  };

  const saveEdit = async () => {
    if (!editGuest) return;
    const name = editName.trim();
    if (!name) {
      toast.error("Nama tamu wajib diisi");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(editGuest.id)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, code: editCode.trim() }),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal simpan");
      toast.success("Perubahan disimpan");
      setEditGuest(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal simpan perubahan", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal hapus");
      toast.success("Tamu dihapus", { description: deleteTarget.name });
      setDeleteTarget(null);
      fetchGuests();
    } catch (err) {
      toast.error("Gagal hapus tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const copyLink = async (code: string) => {
    const link = `${window.location.origin}/?to=${code}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link undangan disalin", { description: link });
    } catch {
      toast.error("Gagal menyalin link", { description: link });
    }
  };

  return (
    <div className="min-h-svh w-full bg-[#eef4fb] px-4 py-8 md:px-8">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        {/* ── Header ── */}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-script text-2xl text-[#1d3461]">
              The Wedding of {WEDDING.couple}
            </p>
            <h1 className="font-elegant text-2xl font-bold tracking-wide text-[#16294a]">
              Guest Manager
            </h1>
          </div>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#1d3461]/30 bg-white px-4 py-2 text-sm font-medium text-[#1d3461] shadow-sm transition hover:bg-[#1d3461] hover:text-white"
          >
            <ExternalLink className="h-4 w-4" aria-hidden />
            Lihat Undangan
          </a>
        </header>

        {/* ── Statistik ── */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            {
              label: "Total Tamu",
              value: String(stats.totalGuests),
              icon: Users,
              tone: "text-[#1d3461]",
            },
            {
              label: "Hadir",
              value: `${stats.hadirCount} (${stats.hadirPax} pax)`,
              icon: CheckCircle2,
              tone: "text-[#4d7c62]",
            },
            {
              label: "Tidak Hadir",
              value: String(stats.tidakCount),
              icon: XCircle,
              tone: "text-[#8b5e52]",
            },
            {
              label: "Masih Ragu",
              value: String(stats.raguCount),
              icon: HelpCircle,
              tone: "text-[#a9834b]",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-2xl border border-[#1d3461]/15 bg-white p-4 shadow-sm"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1d3461]/10 ${s.tone}`}
              >
                <s.icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-[#5a729b]">{s.label}</p>
                <p className="truncate font-elegant text-lg font-semibold text-[#16294a]">
                  {loading ? "..." : s.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <ManagerTabs
          guestsTab={
            <GuestsTab
              loading={loading}
              guests={guests}
              filtered={filteredGuests}
              query={query}
              setQuery={setQuery}
              newName={newName}
              setNewName={setNewName}
              newCode={newCode}
              setNewCode={setNewCode}
              bulkText={bulkText}
              setBulkText={setBulkText}
              adding={adding}
              onAdd={addGuest}
              onBulk={addBulk}
              onEdit={openEdit}
              onDelete={(g) => setDeleteTarget(g)}
              onCopy={copyLink}
            />
          }
          rsvpTab={<RsvpTab loading={loading} rsvps={rsvps} />}
        />

        <p className="pb-4 text-center text-xs text-[#5a729b]">
          Link undangan berformat{" "}
          <span className="font-mono">/?to=&lt;kode-tamu&gt;</span> — nama tamu
          otomatis tampil di cover undangan.
        </p>
      </div>

      {/* ── Dialog edit tamu ── */}
      {editGuest !== null && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4"
          onClick={() => setEditGuest(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-elegant text-lg font-bold text-[#16294a]">
              Edit Tamu
            </h3>
            <p className="mt-1 text-xs text-[#5a729b]">
              Ubah nama dan/atau kode tamu. Kode dipakai di link undangan.
            </p>
            <div className="mt-4 space-y-3">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1d3461]">
                  Nama
                </label>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1d3461]">
                  Kode
                </label>
                <input
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  className={`${inputCls} font-mono`}
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setEditGuest(null)}
                className="rounded-full border border-[#1d3461]/30 px-4 py-2 text-sm font-medium text-[#1d3461] transition hover:bg-[#1d3461]/10"
              >
                Batal
              </button>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-[#1d3461] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {saving && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                )}
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Dialog hapus tamu ── */}
      {deleteTarget !== null && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-elegant text-lg font-bold text-[#16294a]">
              Hapus tamu?
            </h3>
            <p className="mt-2 text-sm text-[#3a5a8c]">
              {deleteTarget.name} akan dihapus permanen. Link undangan dengan
              kode <span className="font-mono">&ldquo;{deleteTarget.code}&rdquo;</span>{" "}
              tidak akan berfungsi lagi.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-[#1d3461]/30 px-4 py-2 text-sm font-medium text-[#1d3461] transition hover:bg-[#1d3461]/10"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-full bg-[#8b5e52] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
              >
                {deleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                )}
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function ManagerTabs({
  guestsTab,
  rsvpTab,
}: {
  guestsTab: React.ReactNode;
  rsvpTab: React.ReactNode;
}) {
  const [tab, setTab] = useState<"tamu" | "rsvp">("tamu");
  return (
    <div>
      <div className="inline-flex rounded-full bg-[#1d3461]/10 p-1">
        {(
          [
            { id: "tamu", label: "Tamu", icon: Users },
            { id: "rsvp", label: "RSVP & Ucapan", icon: CheckCircle2 },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition ${
              tab === t.id
                ? "bg-[#1d3461] text-white shadow"
                : "text-[#1d3461] hover:bg-white/60"
            }`}
          >
            <t.icon className="h-4 w-4" aria-hidden />
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{tab === "tamu" ? guestsTab : rsvpTab}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function GuestsTab(props: {
  loading: boolean;
  guests: Guest[];
  filtered: Guest[];
  query: string;
  setQuery: (v: string) => void;
  newName: string;
  setNewName: (v: string) => void;
  newCode: string;
  setNewCode: (v: string) => void;
  bulkText: string;
  setBulkText: (v: string) => void;
  adding: boolean;
  onAdd: () => void;
  onBulk: () => void;
  onEdit: (g: Guest) => void;
  onDelete: (g: Guest) => void;
  onCopy: (code: string) => void;
}) {
  const {
    loading,
    guests,
    filtered,
    query,
    setQuery,
    newName,
    setNewName,
    newCode,
    setNewCode,
    bulkText,
    setBulkText,
    adding,
    onAdd,
    onBulk,
    onEdit,
    onDelete,
    onCopy,
  } = props;

  return (
    <div className="space-y-4">
      {/* Tambah tamu */}
      <div className="space-y-4 rounded-2xl border border-[#1d3461]/15 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_240px_auto]">
          <div className="space-y-1.5">
            <label
              htmlFor="guest-name"
              className="block text-sm font-medium text-[#1d3461]"
            >
              Nama Tamu
            </label>
            <input
              id="guest-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="cth: Bapak Budi Santoso"
              onKeyDown={(e) => {
                if (e.key === "Enter") onAdd();
              }}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="guest-code"
              className="block text-sm font-medium text-[#1d3461]"
            >
              Kode (opsional)
            </label>
            <input
              id="guest-code"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              placeholder="otomatis dari nama"
              onKeyDown={(e) => {
                if (e.key === "Enter") onAdd();
              }}
              className={inputCls}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={onAdd}
              disabled={adding}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1d3461] px-4 text-sm font-medium text-white shadow transition hover:opacity-90 disabled:opacity-60"
            >
              {adding ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <UserPlus className="h-4 w-4" aria-hidden />
              )}
              Tambah
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="guest-bulk"
            className="block text-sm font-medium text-[#1d3461]"
          >
            Tambah Cepat — satu nama per baris
          </label>
          <textarea
            id="guest-bulk"
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={"Bapak Budi\nKeluarga Andi\nTeman SMA"}
            rows={3}
            className={`${inputCls} resize-none`}
          />
          <button
            onClick={onBulk}
            disabled={adding || !bulkText.trim()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1d3461]/30 px-4 py-2 text-sm font-medium text-[#1d3461] transition hover:bg-[#1d3461] hover:text-white disabled:opacity-50"
          >
            <UserPlus className="h-4 w-4" aria-hidden />
            Tambah Semua
          </button>
        </div>
      </div>

      {/* Daftar tamu */}
      <div className="rounded-2xl border border-[#1d3461]/15 bg-white p-5 shadow-sm">
        <div className="relative mb-4 max-w-sm">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5a729b]"
            aria-hidden
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau kode tamu..."
            className={`${inputCls} pl-9`}
            aria-label="Cari tamu"
          />
        </div>

        {loading ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-12 w-full animate-pulse rounded-xl bg-[#1d3461]/10"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center font-elegant text-sm italic text-[#5a729b]">
            {guests.length === 0
              ? "Belum ada tamu. Tambahkan tamu pertama di atas."
              : "Tidak ada tamu yang cocok dengan pencarian."}
          </p>
        ) : (
          <div className="scrollbar-thin max-h-[520px] overflow-y-auto rounded-xl border border-[#1d3461]/10">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="sticky top-0 bg-[#f6f9fd]">
                <tr className="text-xs uppercase tracking-wide text-[#3a5a8c]">
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">Kode</th>
                  <th className="px-4 py-3 font-semibold">Link Undangan</th>
                  <th className="px-4 py-3 font-semibold">Dibuat</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((g) => (
                  <tr
                    key={g.id}
                    className="border-t border-[#1d3461]/10 transition hover:bg-[#f2f7fd]"
                  >
                    <td className="px-4 py-3 font-medium text-[#16294a]">
                      {g.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full border border-[#1d3461]/30 px-2.5 py-0.5 font-mono text-xs text-[#1d3461]">
                        {g.code}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onCopy(g.code)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[#1d3461] transition hover:bg-[#1d3461] hover:text-white"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden />
                        Salin Link
                      </button>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5a729b]">
                      {formatDate(g.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          aria-label={`Edit ${g.name}`}
                          onClick={() => onEdit(g)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#1d3461] transition hover:bg-[#1d3461]/10"
                        >
                          <Pencil className="h-4 w-4" aria-hidden />
                        </button>
                        <button
                          aria-label={`Hapus ${g.name}`}
                          onClick={() => onDelete(g)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#8b5e52] transition hover:bg-[#8b5e52]/10"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── */

function RsvpTab({ loading, rsvps }: { loading: boolean; rsvps: Rsvp[] }) {
  return (
    <div className="rounded-2xl border border-[#1d3461]/15 bg-white p-5 shadow-sm">
      {loading ? (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-12 w-full animate-pulse rounded-xl bg-[#1d3461]/10"
            />
          ))}
        </div>
      ) : rsvps.length === 0 ? (
        <p className="py-10 text-center font-elegant text-sm italic text-[#5a729b]">
          Belum ada konfirmasi kehadiran masuk.
        </p>
      ) : (
        <div className="scrollbar-thin max-h-[560px] overflow-y-auto rounded-xl border border-[#1d3461]/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="sticky top-0 bg-[#f6f9fd]">
              <tr className="text-xs uppercase tracking-wide text-[#3a5a8c]">
                <th className="px-4 py-3 font-semibold">Nama</th>
                <th className="px-4 py-3 font-semibold">Kehadiran</th>
                <th className="px-4 py-3 font-semibold">Jumlah</th>
                <th className="px-4 py-3 font-semibold">Pesan &amp; Doa</th>
                <th className="px-4 py-3 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {rsvps.map((r) => {
                const badge =
                  ATTENDANCE_BADGE[r.attendance] ?? ATTENDANCE_BADGE.ragu;
                return (
                  <tr
                    key={r.id}
                    className="border-t border-[#1d3461]/10 transition hover:bg-[#f2f7fd]"
                  >
                    <td className="px-4 py-3 font-medium text-[#16294a]">
                      {r.name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#1d3461]">
                      {r.count} orang
                    </td>
                    <td className="max-w-[260px] truncate px-4 py-3 text-sm text-[#3a5a8c]">
                      {r.message ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5a729b]">
                      {formatDate(r.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
