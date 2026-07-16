import Image, { type ImageProps } from "next/image";

type AppImageProps = ImageProps & {
  alt: string;
};

const DEFAULT_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTIiIHZpZXdCb3g9IjAgMCAxNiAxMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjE2IiB5Mj0iMTIiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjRTBGMkZGIi8+PHN0b3Agb2Zmc2V0PSIwLjUyIiBzdG9wLWNvbG9yPSIjRjVGOUZGIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRkZGRkZGIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjEyIiByeD0iMyIgZmlsbD0idXJsKCNnKSIvPjwvc3ZnPg==";

export function AppImage(props: AppImageProps) {
  const { alt, src, blurDataURL, placeholder, ...imageProps } = props;

  // Guard against missing or empty URLs to prevent Next.js from throwing runtime errors.
  // The fallback matches the bounds of the original image (supports fill, width/height) to prevent layout shifts.
  if (!src) {
    return (
      <div
        className={`bg-muted/40 animate-pulse ${imageProps.className || ""}`}
        style={{
          width: imageProps.fill ? "100%" : imageProps.width,
          height: imageProps.fill ? "100%" : imageProps.height,
          position: imageProps.fill ? "absolute" : undefined,
          top: imageProps.fill ? 0 : undefined,
          left: imageProps.fill ? 0 : undefined,
        }}
        aria-label={alt || "Image placeholder"}
        role="img"
      />
    );
  }

  return (
    <Image
      alt={alt}
      src={src}
      blurDataURL={blurDataURL ?? DEFAULT_BLUR_DATA_URL}
      placeholder={placeholder ?? "blur"}
      {...imageProps}
    />
  );
}
