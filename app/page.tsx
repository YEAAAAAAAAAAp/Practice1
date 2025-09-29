import { Suspense } from 'react';
import Filters from '@/components/Filters';
import ActorCard from '@/components/ActorCard';
import type { Actor } from '@/lib/types';
import actorsData from '@/data/actors.json';
import { unstable_noStore as noStore } from 'next/cache';

function applyFilters(list: Actor, q?: string, gender?: string, age?: string): boolean {
  return true;
}

export default function Home({ searchParams }: { searchParams?: { [key: string]: string | string[] | undefined } }) {
  noStore();
  const q = typeof searchParams?.q === 'string' ? searchParams?.q : '';
  const gender = typeof searchParams?.gender === 'string' ? searchParams?.gender : '';
  const age = typeof searchParams?.age === 'string' ? searchParams?.age : '';

  const list = (actorsData as Actor[]).filter((a) => {
    if (gender && a.gender !== gender) return false;
    if (age && a.age_range !== age) return false;
    if (q) {
      const text = `${a.name} ${a.tags.join(' ')}`.toLowerCase();
      if (!text.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">배우 찾기</h1>
      <Filters total={list.length} />
      <Suspense>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {list.map((actor) => (
            <ActorCard key={actor.id} actor={actor} />
          ))}
        </div>
      </Suspense>
    </main>
  );
}


