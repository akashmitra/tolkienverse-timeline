import { Image as ImageIcon } from 'lucide-react';
import type { AgeId, MonumentKind } from '../data/types';
import { ChronicleEmblem } from './ChronicleEmblem';

interface FramedArtworkProps {
  url: string | null;
  expectedPath: string;
  alt: string;
  title: string;
  caption?: string;
  aspect: '16:9' | '4:3';
  emblemKind: MonumentKind | AgeId | 'compass';
  accentColor: string;
  plateLabel?: string;
  className?: string;
}

/**
 * Ornate double-rule bookplate frame matching the Red Book / Obsidian aesthetic.
 * Renders the user's Gemini illustration when present, or a graceful illuminated
 * placeholder card with zero 404 console errors until the image is added.
 */
export function FramedArtwork({
  url,
  expectedPath,
  alt,
  title,
  caption,
  aspect,
  emblemKind,
  accentColor,
  plateLabel,
  className = '',
}: FramedArtworkProps) {
  return (
    <figure className={`bookplate-frame ${aspect === '16:9' ? 'ratio-wide' : 'ratio-plate'} ${className}`}>
      <div className="bookplate-mat">
        <span className="corner-flourish tl" aria-hidden="true" />
        <span className="corner-flourish tr" aria-hidden="true" />
        <span className="corner-flourish bl" aria-hidden="true" />
        <span className="corner-flourish br" aria-hidden="true" />

        <div className="bookplate-viewport">
          {url ? (
            <img
              src={url}
              alt={alt}
              className="bookplate-img"
              loading="eager"
              decoding="async"
            />
          ) : (
            <div
              className="bookplate-placeholder"
              style={{
                ['--plate-accent' as string]: accentColor,
              }}
            >
              <div className="placeholder-rings" aria-hidden="true" />
              <div className="placeholder-emblem">
                <ChronicleEmblem kind={emblemKind} color={accentColor} size={aspect === '16:9' ? 84 : 76} />
              </div>
              <div className="placeholder-title">{title}</div>
              <div className="placeholder-meta">
                <ImageIcon size={12} />
                <span>Awaiting plate · {aspect}</span>
              </div>
              <code className="placeholder-path">{expectedPath}</code>
            </div>
          )}

          {plateLabel && (
            <div className="plate-badge">{plateLabel}</div>
          )}
        </div>
      </div>

      {caption && (
        <figcaption className="bookplate-caption">{caption}</figcaption>
      )}
    </figure>
  );
}
