"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { photoUrl } from "@/lib/photo-url";
import { cx } from "@/lib/utils";

const WIDTHS = [400, 700, 1100, 1600, 2200];

interface PhotoProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
}

export function Photo({ src, alt, sizes = "100vw", className, priority }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt || "Photo unavailable"}
        className={cx("grid place-items-center bg-wash text-muted", className)}
      >
        <ImageOff className="size-6" aria-hidden />
      </div>
    );
  }

  return (
    // The image CDN already resizes and converts, so next/image adds nothing in a static export.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoUrl(src, 1100)}
      srcSet={src.startsWith("http") ? undefined : WIDTHS.map((w) => `${photoUrl(src, w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailedSrc(src)}
      className={cx("bg-wash object-cover", className)}
    />
  );
}
