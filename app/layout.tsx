import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Actors x Directors | MVP',
  description: '신인배우–신인감독 매칭 MVP',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-black text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </body>
    </html>
  );
}


