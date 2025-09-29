"use client";
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';

interface Item {
  name: string;
  email: string;
  message: string;
  fromSlug: string;
  toDirectorSlug?: string;
  toActorSlug?: string;
  createdAt?: string;
}

export default function InboxPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get('q') || '');

  const to = searchParams.get('to') || 'director';
  const slug = searchParams.get('slug') || '';

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (q) params.set('q', q); else params.delete('q');
    replace(`${pathname}?${params.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  useEffect(() => {
    setLoading(true);
    const url = new URL('/api/pr', window.location.origin);
    if (to) url.searchParams.set('to', to);
    if (slug) url.searchParams.set('slug', slug);
    fetch(url.toString()).then((r)=>r.json()).then((d)=>{
      setItems(d.items || []);
      setLoading(false);
    });
  }, [to, slug]);

  const filtered = useMemo(() => {
    if (!q) return items;
    return items.filter((i) => `${i.name} ${i.email} ${i.message} ${i.fromSlug}`.toLowerCase().includes(q.toLowerCase()));
  }, [items, q]);

  return (
    <main>
      <h1 className="mb-4 text-2xl font-semibold">PR 인박스</h1>
      <div className="mb-4 flex items-center gap-2">
        <Tab targetTo="director" active={to==='director'} label="감독으로 받은 PR" />
        <Tab targetTo="actor" active={to==='actor'} label="배우로 받은 PR" />
      </div>
      <div className="mb-4 flex gap-3">
        <input value={slug} onChange={(e)=>updateQuery({to, slug: e.target.value})} placeholder="slug"
               className="w-44 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" aria-label="slug" />
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="검색(보낸 사람/메시지 등)"
               className="flex-1 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" aria-label="검색" />
      </div>
      {loading ? (
        <div className="text-sm text-gray-400">불러오는 중...</div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 && <div className="text-sm text-gray-400">결과가 없습니다.</div>}
          {filtered.map((it, idx) => (
            <div key={idx} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between text-sm">
                <div className="font-medium">{it.name} &lt;{it.email}&gt;</div>
                <div className="text-xs text-gray-400">{it.createdAt}</div>
              </div>
              <div className="mt-2 text-sm whitespace-pre-wrap">{it.message}</div>
              <div className="mt-2 text-xs text-gray-400">
                from: {it.fromSlug} / toDirector: {it.toDirectorSlug || '-'} / toActor: {it.toActorSlug || '-'}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );

  function updateQuery({ to, slug }: { to: string; slug: string }) {
    const params = new URLSearchParams(searchParams);
    params.set('to', to);
    if (slug) params.set('slug', slug); else params.delete('slug');
    replace(`${pathname}?${params.toString()}`);
  }

  function Tab({ targetTo, active, label }: { targetTo: string; active: boolean; label: string }) {
    return (
      <button
        className={`rounded-md px-3 py-2 text-sm ring-1 ${active ? 'bg-brand-600 ring-brand-500' : 'bg-white/5 ring-white/10'}`}
        onClick={() => updateQuery({ to: targetTo, slug })}
        aria-pressed={active}
      >{label}</button>
    );
  }
}


