import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
};

export function OptimizedImage({ src, alt, width = 1600, height = 1200, className, priority, sizes }: Props) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority={priority}
      sizes={sizes || "(max-width: 768px) 100vw, 80vw"}
    />
  );
}
