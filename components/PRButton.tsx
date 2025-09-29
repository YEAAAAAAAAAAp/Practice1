"use client";
import { useState } from 'react';
import Modal from '@/components/Modal';
import Toast from '@/components/Toast';
import type { Actor } from '@/lib/types';

export default function PRButton({ actor }: { actor: Actor }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    const payload = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      message: String(formData.get('message') || ''),
      // 배우 상세에서 감독에게 보내는 케이스 가정: toDirectorSlug는 사용자가 선택/입력 필요하지만 MVP에선 생략
      toActorSlug: actor.slug,
      fromSlug: actor.slug,
    };
    const res = await fetch('/api/pr', { method: 'POST', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } });
    setLoading(false);
    if (res.ok) {
      setOpen(false);
      setToast('성공적으로 전달되었습니다.');
    } else {
      setToast('전송에 실패했습니다.');
    }
  }

  return (
    <div>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold hover:bg-brand-500"
        aria-label="감독에게 PR하기"
      >감독에게 PR하기</button>

      <Modal open={open} onClose={() => setOpen(false)} title="감독에게 PR하기">
        <form action={onSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-sm" htmlFor="name">이름</label>
            <input id="name" name="name" required className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm" htmlFor="email">이메일</label>
            <input id="email" name="email" type="email" required className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-sm" htmlFor="message">메시지</label>
            <textarea id="message" name="message" rows={4} required className="w-full resize-none rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" />
          </div>
          <button
            disabled={loading}
            className="inline-flex items-center rounded-md bg-white/10 px-4 py-2 text-sm hover:bg-white/20 disabled:opacity-50"
            aria-label="PR 제출"
          >{loading ? '전송 중...' : '제출'}</button>
        </form>
      </Modal>
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}


