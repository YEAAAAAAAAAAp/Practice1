import directors from '@/data/directors.json';
import type { Director } from '@/lib/types';
import Link from 'next/link';

export default function DirectorsPage() {
  const list = directors as Director[];
  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">감독 찾기</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {list.map((d) => (
          <Link key={d.id} href={`/directors/${d.slug}`} className="group relative overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
            <div className="aspect-[3/4] w-full">
              <img src={d.thumb} alt={`${d.name} 썸네일`} loading="lazy" className="h-full w-full object-cover" />
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3">
              <div className="text-sm font-semibold">{d.name}</div>
              <div className="mt-1 line-clamp-1 text-xs text-gray-300">{[d.city, ...(d.preferredGenres || []).slice(0,1), ...(d.preferredTones || []).slice(0,1)].filter(Boolean).join(' · ')}</div>
              {d.needs?.length > 0 && (
                <div className="mt-1 line-clamp-1 text-xs text-gray-300">니즈: {d.needs.slice(0,3).join(' · ')}</div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}


