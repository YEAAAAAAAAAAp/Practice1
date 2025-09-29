"use client";
import { useEffect, useState } from 'react';

interface ToastProps {
  message: string;
  duration?: number;
  onClose?: () => void;
}

export default function Toast({ message, duration = 2500, onClose }: ToastProps) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setOpen(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(t);
  }, [duration, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-x-0 bottom-6 z-50 flex justify-center">
      <div className="rounded-md bg-zinc-900/90 px-4 py-2 text-sm shadow-lg ring-1 ring-white/10">
        {message}
      </div>
    </div>
  );
}


