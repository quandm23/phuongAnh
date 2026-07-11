import Image, { type ImageProps } from "next/image";

type AppImageProps = ImageProps & {
  alt: string;
};

export function AppImage(props: AppImageProps) {
  const { alt, ...imageProps } = props;

  return <Image unoptimized alt={alt} {...imageProps} />;
}
