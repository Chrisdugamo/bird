import { ChangeEvent, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth/AuthContext";

// Downscale an uploaded image to a small square data URL (keeps localStorage light).
function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read error"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;
        const s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = () => reject(new Error("img error"));
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user) return null;
  const initial = name.trim().charAt(0).toUpperCase() || "U";

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await fileToAvatar(file);
      setAvatarUrl(url);
    } catch {
      /* ignore */
    }
  }

  async function save() {
    setBusy(true);
    await updateUser({ name: name.trim() || user!.name, phone: phone.trim(), avatarUrl });
    setBusy(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="relative min-h-screen bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 rounded-full bg-bird-500/15 blur-[130px]" />
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/5 bg-ink-950/80 px-5 py-4 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition hover:bg-white/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="font-display text-xl font-bold">Editar perfil</h1>
      </header>

      <main className="relative z-[1] mx-auto max-w-md px-6 py-8">
        {/* avatar with upload */}
        <div className="flex flex-col items-center">
          <div className="relative">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" referrerPolicy="no-referrer" className="h-28 w-28 rounded-full object-cover ring-2 ring-bird-500/40" />
            ) : (
              <span
                className="flex h-28 w-28 items-center justify-center rounded-full font-display text-4xl font-bold text-ink-950"
                style={{ background: `linear-gradient(135deg, hsl(${user.avatarHue},70%,65%), hsl(${user.avatarHue + 40},70%,50%))` }}
              >
                {initial}
              </span>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full bg-bird-gradient text-ink-950 shadow-glow"
              aria-label="Cambiar foto"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </button>
          </div>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPick} />
          <button onClick={() => fileRef.current?.click()} className="mt-4 text-sm font-medium text-bird-300 hover:underline">
            Cambiar foto
          </button>
        </div>

        <div className="mt-8 space-y-3">
          <Field label="Nombre" value={name} onChange={setName} placeholder="Tu nombre" />
          <Field label="Teléfono" value={phone} onChange={setPhone} placeholder="+506 0000 0000" type="tel" />
          <div>
            <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/40">Email</span>
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3.5 text-sm text-white/50">
              {user.email}
            </div>
          </div>
        </div>

        <button onClick={save} disabled={busy} className="btn-primary mt-7 w-full">
          {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" /> : saved ? "¡Guardado!" : "Guardar cambios"}
        </button>
        {saved && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 text-center text-sm text-bird-300">
            Perfil actualizado
          </motion.p>
        )}
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/40">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white placeholder:text-white/30 transition focus:border-bird-500/50 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-bird-500/20"
      />
    </label>
  );
}
