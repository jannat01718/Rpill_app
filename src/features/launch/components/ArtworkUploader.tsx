"use client";

import { useRef } from "react";
import { artworkRules } from "@/domain/launchValidation";
import type { ArtworkSelection } from "../types";

async function inspectArtwork(file: File): Promise<ArtworkSelection> {
  const bitmap = await createImageBitmap(file);
  const selection: ArtworkSelection = {
    file,
    name: file.name,
    type: file.type,
    size: file.size,
    width: bitmap.width,
    height: bitmap.height,
    previewUrl: URL.createObjectURL(file),
  };
  bitmap.close();
  return selection;
}

function UploadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 16V4" />
      <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function ArtworkUploader({ value, error, onChange }: { value: ArtworkSelection | null; error?: string; onChange: (value: ArtworkSelection | null) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    try {
      const next = await inspectArtwork(file);
      if (value?.previewUrl) URL.revokeObjectURL(value.previewUrl);
      onChange(next);
    } catch {
      onChange({ file, name: file.name, type: file.type, size: file.size, width: 0, height: 0, previewUrl: "" });
    }
  }

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={`flex min-h-[13rem] w-full min-w-0 items-center gap-4 rounded-[1rem] border border-dashed bg-primary/[0.07] p-5 text-left transition-colors hover:bg-primary/[0.11] ${error ? "border-danger/70" : "border-primary/30"}`}
      >
        <span className="grid size-24 shrink-0 place-items-center overflow-hidden rounded-[1rem] border border-white/[0.10] bg-background-raised text-secondary shadow-[inset_0_1px_0_rgba(255,255,255,0.025)] sm:size-28">
          {value?.previewUrl ? <img src={value.previewUrl} alt="Token artwork preview" className="size-full object-cover" /> : <UploadIcon />}
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block text-[1rem] font-semibold text-text-primary">{value ? value.name : "Upload token artwork"}</strong>
          <span className="mt-2 block text-[0.6875rem] leading-5 text-text-muted">PNG, JPG or WebP · maximum 5 MB · minimum 128 × 128 px</span>
          {value ? <span className="mt-2 block font-mono text-[0.625rem] text-text-secondary">{value.width}×{value.height} · {(value.size / 1024 / 1024).toFixed(2)} MB · tap to replace</span> : null}
        </span>
      </button>
      <input ref={inputRef} type="file" className="sr-only" accept={artworkRules.acceptedMimeTypes.join(",")} onChange={(event) => void handleFile(event.target.files?.[0])} />
      {value ? (
        <button type="button" className="mt-2 text-[0.625rem] font-semibold text-text-muted hover:text-danger" onClick={() => { if (value.previewUrl) URL.revokeObjectURL(value.previewUrl); onChange(null); }}>
          Remove artwork
        </button>
      ) : null}
      {error ? <p className="mt-1.5 text-xs text-danger" role="alert">{error}</p> : null}
    </div>
  );
}
