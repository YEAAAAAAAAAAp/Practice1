"use client";
import { useEffect } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} aria-label="모달 닫기 오버레이" />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-white/10 bg-zinc-900 p-5 shadow-xl">
        {title && <h3 className="mb-3 text-lg font-semibold">{title}</h3>}
        {children}
        <button
          onClick={onClose}
          className="mt-4 inline-flex items-center rounded-md bg-white/10 px-3 py-2 text-sm hover:bg-white/20"
          aria-label="모달 닫기"
        >닫기</button>
      </div>
    </div>
  );
}


