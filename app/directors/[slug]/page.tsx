import directors from '@/data/directors.json';
import type { Director } from '@/lib/types';
import PRButton from '@/components/PRButton';
import { notFound } from 'next/navigation';

interface PageProps { params: { slug: string } }

export function generateStaticParams() {
  return (directors as Director[]).map((d) => ({ slug: d.slug }));
}

export default function DirectorDetail({ params }: PageProps) {
  const director = (directors as Director[]).find((d) => d.slug === params.slug);
  if (!director) return notFound();

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2">
          <div className="aspect-video overflow-hidden rounded-xl ring-1 ring-white/10">
            <img src={director.thumb} alt={`${director.name} 썸네일`} className="h-full w-full object-cover" />
          </div>
        </div>
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold">{director.name}</h1>
          <div className="text-sm text-gray-300">
            {director.city && <div>지역: {director.city}</div>}
            {director.preferredGenres?.length > 0 && <div>선호 장르: {director.preferredGenres.join(', ')}</div>}
            {director.preferredTones?.length > 0 && <div>선호 톤: {director.preferredTones.join(', ')}</div>}
            {director.needs?.length > 0 && <div>캐스팅 니즈: {director.needs.join(', ')}</div>}
          </div>
          {director.bio && <p className="text-sm text-gray-200">{director.bio}</p>}
          {director.references?.length ? (
            <div className="text-sm">
              <div className="mb-1 font-medium">레퍼런스</div>
              <ul className="list-inside list-disc text-brand-300 underline">
                {director.references.map((r, i) => (
                  <li key={i}><a href={r} target="_blank" rel="noreferrer">{r}</a></li>
                ))}
              </ul>
            </div>
          ) : null}
          <PRButton actor={{
            // 배우가 아닌 쪽에서 보내기 케이스 지원 위해 fromSlug만 사용
            id: director.id,
            slug: director.slug,
            name: director.name,
            age_range: '20s',
            gender: 'Other',
            city: director.city,
            height_cm: 170,
            tags: director.needs || [],
            thumb: director.thumb,
            stills: [],
          }} />
        </div>
      </div>
    </section>
  );
}


