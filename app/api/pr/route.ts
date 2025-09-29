import { NextResponse } from 'next/server';
import type { PRPayload } from '@/lib/types';

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => ({}))) as PRPayload;
  console.log('[PR] payload:', payload);
  const now = new Date().toISOString();
  const saved = { ...payload, createdAt: now };
  const box = (globalThis as any).__PR_BOX || { items: [] as PRPayload[] };
  box.items.push(saved);
  (globalThis as any).__PR_BOX = box;
  return NextResponse.json({ ok: true, saved });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const to = searchParams.get('to'); // 'director' | 'actor'
  const slug = searchParams.get('slug') || undefined;
  const box = (globalThis as any).__PR_BOX || { items: [] as PRPayload[] };
  let items = box.items as PRPayload[];

  if (to === 'director' && slug) {
    items = items.filter((i) => i.toDirectorSlug === slug);
  } else if (to === 'actor' && slug) {
    items = items.filter((i) => i.toActorSlug === slug);
  }
  items = items.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  return NextResponse.json({ ok: true, items });
}


