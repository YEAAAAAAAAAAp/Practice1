"use client";
import Link from 'next/link';
import { useState } from 'react';
import HoverPreview from './HoverPreview';
import type { Actor } from '@/lib/types';

interface ActorCardProps {
  actor: Actor;
}

export default function ActorCard({ actor }: ActorCardProps) {
  const [hovered, setHovered] = useState(false);
  const [activeMobile, setActiveMobile] = useState(false);

  return (
    <div
      className="group relative overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => setActiveMobile((v) => !v)}
      role="button"
      aria-label={`${actor.name} 카드`}
    >
      <div className="aspect-[3/4] w-full">
        {/* 기본 썸네일 */}
        <img
          src={actor.thumb}
          alt={`${actor.name} 썸네일`}
          loading="lazy"
          className={`h-full w-full object-cover transition-opacity duration-300 ${hovered || activeMobile ? 'opacity-0' : 'opacity-100'}`}
          data-loaded="true"
        />
        {/* 호버/탭 프리뷰 */}
        <div className={`absolute inset-0 ${hovered || activeMobile ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
             aria-hidden={!hovered && !activeMobile}>
          <HoverPreview
            videoSrc={actor.previewVideo}
            stills={actor.previewVideo ? undefined : actor.stills}
            alt={`${actor.name} 프리뷰`}
            className="h-full w-full"
            active={hovered || activeMobile}
          />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-3">
        <div>
          <div className="text-sm font-semibold">{actor.name}</div>
          {actor.tags?.length > 0 && (
            <div className="mt-1 line-clamp-1 text-xs text-gray-300">{actor.tags.slice(0, 3).join(' · ')}</div>
          )}
        </div>
      </div>
      <Link
        href={`/actors/${actor.slug}`}
        className="absolute inset-0"
        aria-label={`${actor.name} 상세로 이동`}
      />
    </div>
  );
}


