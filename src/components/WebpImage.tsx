import React from "react";

interface WebpImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  bleed?: boolean;
  priority?: boolean;
}

/**
 * Renders photos explicitly via WebP <picture> source with crisp decoding and optional edge-bleed framing.
 */
export const WebpImage: React.FC<WebpImageProps> = ({
  src,
  alt,
  className = "",
  bleed = false,
  priority = false,
  ...rest
}) => {
  const isWebp = src.toLowerCase().includes(".webp") || src.startsWith("data:image/webp");
  const combinedClass = `sdwa-webp-photo${bleed ? " scale-[1.04]" : ""} ${className}`.trim();

  return (
    <picture className="contents">
      {isWebp && <source srcSet={src} type="image/webp" />}
      <img
        src={src}
        alt={alt}
        className={combinedClass}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        {...rest}
      />
    </picture>
  );
};
