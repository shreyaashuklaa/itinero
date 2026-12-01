import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface BlurImageProps {
  src: string;
  alt: string;
  blurColor?: string;
  priority?: boolean;
  className?: string;
}

export function BlurImage({
  src,
  alt,
  blurColor = '#1E293B',
  priority = false,
  className,
}: BlurImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{ backgroundColor: blurColor }}
    >
      {!loaded && !failed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/10 via-transparent to-black/25"
        />
      )}
      {!failed && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-opacity duration-300"
        />
      )}
    </div>
  );
}
