"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ActivityImage } from "@/content/portfolio";

const NAV_BTN =
  "border-fami-gold/50 text-fami-ivory hover:border-fami-gold hover:text-fami-gold focus-visible:ring-fami-gold type-label rounded-md border bg-black/60 px-4 py-2 focus:outline-none focus-visible:ring-2";

/**
 * Visuals for an activity with several images. The featured card shows the first
 * two side by side (`sm+`); otherwise only the first is shown with a "1/N" badge.
 * Every image opens in a native `<dialog>` with prev/next.
 */
export function ActivityGallery({
  images,
  featured,
}: {
  images: ActivityImage[];
  featured: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const active = current === null ? undefined : images[current];

  const open = (index: number) => {
    setCurrent(index);
    dialogRef.current?.showModal();
  };
  const step = (delta: number) =>
    setCurrent((i) => (i === null ? i : (i + delta + images.length) % images.length));

  return (
    <>
      <div
        className={`relative grid flex-1 content-center gap-2 bg-black/30 p-2 ${featured ? "sm:grid-cols-2" : ""}`}
      >
        {images.slice(0, featured ? 2 : 1).map((image, i) => (
          <button
            key={image.src}
            type="button"
            onClick={() => open(i)}
            aria-label={`画像を拡大: ${image.alt}`}
            className={`focus-visible:ring-fami-gold relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-md focus:outline-none focus-visible:ring-2 ${i > 0 ? "hidden sm:block" : ""} ${featured ? "" : "sm:aspect-[16/9]"}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={
                featured
                  ? "(min-width: 640px) 50vw, 100vw"
                  : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              }
              className="object-contain"
              loading={featured && i === 0 ? "eager" : undefined}
            />
          </button>
        ))}
        <span
          aria-hidden="true"
          className={`type-label text-fami-ivory pointer-events-none absolute top-4 right-4 rounded-md bg-black/75 px-2 py-1 ${featured && images.length <= 2 ? "sm:hidden" : ""}`}
        >
          1/{images.length}
        </span>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="画像の拡大表示"
        onClose={() => setCurrent(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        className="text-fami-ivory m-auto max-h-none max-w-none rounded-lg border-0 bg-[#0e1118] p-2 backdrop:bg-black/85"
      >
        {active && current !== null ? (
          <div className="w-[min(92vw,calc(100svh-7rem))]">
            <Image
              key={active.src}
              src={active.src}
              alt={active.alt}
              width={1350}
              height={1350}
              sizes="94vw"
              className="aspect-square w-full rounded-md object-contain"
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className={NAV_BTN}
                  onClick={() => step(-1)}
                  aria-label="前の画像"
                >
                  ◀
                </button>
                <span className="type-label min-w-14 text-center" aria-live="polite">
                  {current + 1} / {images.length}
                </span>
                <button
                  type="button"
                  className={NAV_BTN}
                  onClick={() => step(1)}
                  aria-label="次の画像"
                >
                  ▶
                </button>
              </div>
              <button type="button" className={NAV_BTN} onClick={() => dialogRef.current?.close()}>
                CLOSE
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
