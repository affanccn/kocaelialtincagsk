"use client";

import { useId, useRef, useState } from "react";
import Image from "@/components/ui/SafeImage";
import { inputCls, labelCls, uploadAdminAsset, type UploadFolder } from "./panel-utils";

export function ImageField({
  label,
  value,
  onChange,
  folder,
  preserveAlpha = false,
  hint,
  allowClear = true,
}: {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder: UploadFolder;
  preserveAlpha?: boolean;
  hint?: string;
  allowClear?: boolean;
}) {
  const inputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    setUploading(true);
    setErr(null);
    try {
      const url = await uploadAdminAsset(f, folder, { preserveAlpha, maxSide: preserveAlpha ? 1024 : 1600 });
      onChange(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Yükleme başarısız.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
      setUploading(false);
    }
  };

  return (
    <div className="rounded-xl border border-chalk/10 bg-night/55 p-3.5">
      <span className={labelCls}>{label}</span>
      {hint && <p className="mt-0.5 text-xs text-chalk/50">{hint}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {value ? (
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gold/35 bg-white/5">
            <Image src={value} alt={label} fill sizes="64px" className="object-contain" />
          </div>
        ) : (
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-dashed border-chalk/20 text-[10px] uppercase text-chalk/40">
            Yok
          </div>
        )}

        <div className="flex flex-1 flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            id={inputId}
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files)}
            className="sr-only"
          />
          <label
            htmlFor={inputId}
            className="cursor-pointer rounded-full bg-gold px-4 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-night transition-colors hover:bg-gold-light"
          >
            {uploading ? "Yükleniyor..." : value ? "Görseli Değiştir" : "Telefondan Yükle"}
          </label>
          {allowClear && value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="rounded-full border border-red-400/35 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/15"
            >
              Kaldır
            </button>
          )}
        </div>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/logo.png veya https://..."
        aria-label={`${label} adresi`}
        className={`${inputCls} mt-2.5 text-xs`}
      />

      {err && <p className="mt-1.5 text-xs text-red-300">{err}</p>}
    </div>
  );
}
