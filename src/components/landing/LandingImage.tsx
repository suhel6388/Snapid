import React from "react";

export type LandingImageAsset = "raw" | "passport" | "sheet" | "brand-mark";

interface AssetEntry {
  width: number;
  height: number;
  avifSrcSet?: string;
  webpSrcSet: string;
  fallbackSrc: string;
  blurDataURL?: string;
}

const LANDING_IMAGE_MANIFEST: Record<LandingImageAsset, AssetEntry> = {
  raw: {
    width: 800,
    height: 1200,
    avifSrcSet: "/images/raw-400.avif 400w, /images/raw-800.avif 800w",
    webpSrcSet: "/images/raw-400.webp 400w, /images/raw-800.webp 800w",
    fallbackSrc: "/images/raw.jpg",
    blurDataURL:
      "data:image/webp;base64,UklGRpQAAABXRUJQVlA4IIgAAADwAwCdASoQABgAPt1apkyopSOiMAgBEBuJYwDCgCEtNXLj9+TArETSAPjkIyXmC8mHLWPFseGh7/xmAXs6stT13Gnb0Z5jzffvNhFqxVcJIIq0yUpPr441ZoPNGyGHcdtu1fASm+d5dFynK7vW84c0kq5JVgwjlQ/y8Bj+pGHLauVLeAzDaAAA",
  },
  passport: {
    width: 785,
    height: 930,
    avifSrcSet: "/images/passport-400.avif 400w, /images/passport-785.avif 785w",
    webpSrcSet: "/images/passport-400.webp 400w, /images/passport-785.webp 785w",
    fallbackSrc: "/images/passport.png",
  },
  sheet: {
    width: 800,
    height: 1132,
    avifSrcSet: "/images/sheet-400.avif 400w, /images/sheet-800.avif 800w",
    webpSrcSet: "/images/sheet-400.webp 400w, /images/sheet-800.webp 800w",
    fallbackSrc: "/images/sheet.jpg",
    blurDataURL:
      "data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAABQAwCdASoQABcAPt1apkyopSOiMAgBEBuJaQAAUqip/yhYAAD+4ey5eJZ5d2Iam/h8xbkWAfT3pH1uqybh1roVJa/Z7hxdpWm1g3YGblQiipUxUyEzfAQiAAA=",
  },
  "brand-mark": {
    width: 64,
    height: 64,
    webpSrcSet: "/images/brand-mark-64.webp 64w",
    fallbackSrc: "/brand-mark.png",
  },
};

export interface LandingImageProps {
  asset: LandingImageAsset;
  alt: string;
  sizes?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Responsive <picture> renderer for landing page assets.
 * Required because Next.js static export (`output: "export"` + `unoptimized: true`)
 * does not emit AVIF/WebP or responsive srcSet variants for `next/image`.
 */
export default function LandingImage({
  asset,
  alt,
  sizes,
  fill = false,
  width,
  height,
  priority = false,
  loading,
  fetchPriority,
  className = "",
  style,
}: LandingImageProps) {
  const entry = LANDING_IMAGE_MANIFEST[asset];
  const resolvedLoading = loading ?? (priority ? "eager" : "lazy");
  const resolvedPriority = fetchPriority ?? (priority ? "high" : "low");
  const resolvedSizes = sizes ?? (fill ? "100vw" : `${width ?? entry.width}px`);

  const imgStyle: React.CSSProperties = {
    color: "transparent",
    ...(entry.blurDataURL
      ? {
          backgroundImage: `url("${entry.blurDataURL}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : {}),
    ...style,
  };

  return (
    <picture className={fill ? "absolute inset-0 block h-full w-full" : "contents"}>
      {entry.avifSrcSet && (
        <source type="image/avif" srcSet={entry.avifSrcSet} sizes={resolvedSizes} />
      )}
      <source type="image/webp" srcSet={entry.webpSrcSet} sizes={resolvedSizes} />
      <img
        src={entry.fallbackSrc}
        alt={alt}
        width={fill ? undefined : (width ?? entry.width)}
        height={fill ? undefined : (height ?? entry.height)}
        loading={resolvedLoading}
        decoding="async"
        fetchPriority={resolvedPriority}
        className={fill ? `h-full w-full ${className}`.trim() : className}
        style={imgStyle}
      />
    </picture>
  );
}
