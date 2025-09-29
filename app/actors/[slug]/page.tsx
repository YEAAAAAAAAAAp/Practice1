import actors from '@/data/actors.json';
import type { Actor } from '@/lib/types';
import HoverPreview from '@/components/HoverPreview';
import PRButton from '@/components/PRButton';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return (actors as Actor[]).map((a) => ({ slug: a.slug }));
}

export default function ActorDetail({ params }: PageProps) {
  const actor = (actors as Actor[]).find((a) => a.slug === params.slug);
  if (!actor) return notFound();

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="aspect-video overflow-hidden rounded-xl ring-1 ring-white/10">
            <HoverPreview
              videoSrc={actor.previewVideo}
              stills={actor.previewVideo ? undefined : actor.stills}
              alt={`${actor.name} 프리뷰`}
              className="h-full w-full"
              active
            />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold">{actor.name}</h1>
          <div className="text-sm text-gray-300">
            <div>연령대: {actor.age_range}</div>
            {actor.height_cm && <div>키: {actor.height_cm}cm</div>}
            {actor.city && <div>지역: {actor.city}</div>}
            {actor.tags?.length > 0 && <div>태그: {actor.tags.join(', ')}</div>}
          </div>
          {actor.bio && <p className="text-sm text-gray-200">{actor.bio}</p>}
          <div className="flex gap-3">
            {actor.sns?.instagram && (
              <a className="underline" href={actor.sns.instagram} target="_blank" rel="noreferrer" aria-label="인스타그램">Instagram</a>
            )}
            {actor.sns?.youtube && (
              <a className="underline" href={actor.sns.youtube} target="_blank" rel="noreferrer" aria-label="유튜브">YouTube</a>
            )}
          </div>
          <PRButton actor={actor} />
        </div>
      </div>

      {/* 스틸컷 갤러리 */}
      {actor.stills?.length > 0 && (
        <div>
          <h2 className="mb-3 text-lg font-semibold">스틸컷</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {actor.stills.map((s, i) => (
              <img key={i} src={s} alt={`${actor.name} 스틸 ${i + 1}`} loading="lazy" className="aspect-[3/2] w-full rounded-lg object-cover" />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

 


