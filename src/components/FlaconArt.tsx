import React, { useEffect, useState } from 'react';
import { FragranceItem } from '../types/fragrance';

interface FlaconArtProps {
  fragrance: FragranceItem;
  selectedVolume?: string;
  className?: string;
}

const FlaconArtComponent: React.FC<FlaconArtProps> = ({
  fragrance,
  selectedVolume,
  className = '',
}) => {
  const [imgSrc, setImgSrc] = useState<string>(fragrance.image);
  const activeVolume = (selectedVolume || fragrance.defaultVolume).toUpperCase();

  useEffect(() => {
    setImgSrc(fragrance.image);
  }, [fragrance.image]);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.currentTarget;
    if (target.src.includes('perfume-thumbs/dark-375x500')) {
      const fallbackUrl = target.src.replace(
        'perfume-thumbs/dark-375x500',
        'perfume/375x500'
      );
      setImgSrc(fallbackUrl);
      target.src = fallbackUrl;
    } else if (target.src.includes('perfume-thumbs/375x500')) {
      const fallbackUrl = target.src.replace(
        'perfume-thumbs/375x500',
        'perfume/375x500'
      );
      setImgSrc(fallbackUrl);
      target.src = fallbackUrl;
    } else if (imgSrc.includes('perfume-thumbs/dark-375x500')) {
      const fallbackUrl = imgSrc.replace(
        'perfume-thumbs/dark-375x500',
        'perfume/375x500'
      );
      setImgSrc(fallbackUrl);
      target.src = fallbackUrl;
    }
  };

  return (
    <div
      className={`vorvan-flacon-stage isolate relative w-full h-full flex items-center justify-center overflow-hidden p-0 select-none ${className}`}
      style={{
        colorScheme: 'only dark',
        padding: 0,
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 50% 48%, rgba(235, 223, 200, 0.94) 0%, rgba(195, 170, 125, 0.62) 40%, rgba(30, 24, 16, 0.92) 74%, #0d0d0d 100%)',
      }}
      aria-label={`${fragrance.house} ${fragrance.name} ${activeVolume}`}
    >
      {/* Curated Perfume Bottle Photo with Luminous Champagne Spotlight, Multiply Blend & Soft Oval Edge Mask */}
      <img
        src={imgSrc}
        alt={`${fragrance.house} — ${fragrance.name} (${activeVolume})`}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        onError={handleImageError}
        style={{
          mixBlendMode: 'multiply',
          WebkitMaskImage:
            'radial-gradient(ellipse 47% 49% at 50% 50%, #000000 58%, rgba(0,0,0,0.65) 78%, transparent 98%)',
          maskImage:
            'radial-gradient(ellipse 47% 49% at 50% 50%, #000000 58%, rgba(0,0,0,0.65) 78%, transparent 98%)',
          filter: 'contrast(1.04) brightness(1.02)',
        }}
        className="relative z-[5] w-full h-full object-contain p-2.5 mix-blend-multiply group-hover:scale-105 transition-transform duration-700"
        data-testid={`flacon-img-${fragrance.id}`}
      />

      {/* Delicate Perimeter Vignette to Melt Outer Edges Smoothly into Obsidian Card */}
      <div
        className="vorvan-flacon-vignette pointer-events-none absolute inset-0 z-10"
        style={{
          colorScheme: 'only dark',
          background:
            'radial-gradient(ellipse 86% 88% at 50% 50%, transparent 55%, rgba(13, 13, 13, 0.68) 84%, #0d0d0d 100%)',
          boxShadow: 'inset 0 0 18px 4px rgba(13, 13, 13, 0.85)',
        }}
      />
    </div>
  );
};

export const FlaconArt = React.memo(FlaconArtComponent);

