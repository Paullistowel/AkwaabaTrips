"use client";

import { useState, type ComponentProps } from "react";

/** Hosts such as Vercel refuse requests over 4.5 MB, so photos are made smaller before they are sent. */
const BUDGET = 3.8 * 1024 * 1024;
const steps = [[1920, 0.82], [1600, 0.75], [1280, 0.68]] as const;

async function shrink(file: File, limit: number): Promise<File> {
  if (file.size <= Math.min(limit, 400_000)) return file;
  const photo = await createImageBitmap(file).catch(() => null);
  if (!photo) return file; // the server explains what is wrong with it
  let best = file;
  for (const [max, quality] of steps) {
    const scale = Math.min(1, max / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(photo.width * scale);
    canvas.height = Math.round(photo.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) break;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < best.size) best = new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
    if (best.size <= limit) break;
  }
  photo.close();
  return best;
}

export function PhotoInput(props: ComponentProps<"input">) {
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        {...props} type="file" accept="image/jpeg,image/png,image/webp"
        onChange={async (e) => {
          const input = e.currentTarget;
          const chosen = [...(input.files ?? [])];
          if (!chosen.length) return;
          setBusy(true);
          // Pressing the button early is remembered, and the form is sent once the photos are ready.
          const { form } = input;
          let held: { by: HTMLElement | null } | undefined;
          const hold = (s: SubmitEvent) => { s.preventDefault(); s.stopPropagation(); held = { by: s.submitter }; };
          form?.addEventListener("submit", hold, true);
          try {
            const ready = new DataTransfer();
            for (const f of chosen) ready.items.add(await shrink(f, BUDGET / chosen.length));
            input.files = ready.files;
          } finally {
            form?.removeEventListener("submit", hold, true);
            setBusy(false);
            if (held) form?.requestSubmit(held.by);
          }
        }}
      />
      {busy && <span role="status" className="mt-1 block text-sm font-normal text-graphite/75">Preparing photos…</span>}
    </>
  );
}
