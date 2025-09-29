"use client";
import { useEffect, useMemo, useRef, useState } from 'react';

interface HoverPreviewProps {
  videoSrc?: string;
  stills?: string[];
  alt: string;
  className?: string;
  active?: boolean; // 모바일 탭 토글용
}

export default function HoverPreview({ videoSrc, stills, alt, className, active }: HoverPreviewProps) {
  const [isInView, setIsInView] = useState(false);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  // 이미지 프리로드
  useEffect(() => {
    if (!stills || stills.length === 0) return;
    const imgs = stills.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });
    return () => {
      imgs.forEach((img) => {
        // no-op; allow GC
      });
    };
  }, [stills]);

  // 뷰포트 관찰
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => setIsInView(e.isIntersecting));
    }, { threshold: 0.2 });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  // 슬라이드 타이머
  useEffect(() => {
    if (videoSrc) return; // 비디오는 타이머 불필요
    if (!(active ?? true)) return;
    if (!isInView) return;
    if (!stills || stills.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % stills.length);
    }, 500);
    return () => clearInterval(timer);
  }, [videoSrc, stills, isInView, active]);

  const currentImage = useMemo(() => {
    if (!stills || stills.length === 0) return undefined;
    return stills[index % stills.length];
  }, [stills, index]);

  return (
    <div ref={ref} className={className}>
      {videoSrc ? (
        (active ?? true) && isInView ? (
          // 비디오: hover/active + in-view일 때만 로드
          <video
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover"
            aria-label={`${alt} 프리뷰 비디오`}
          />
        ) : (
          <div className="h-full w-full" aria-hidden />
        )
      ) : currentImage ? (
        <img
          src={currentImage}
          alt={alt}
          onLoad={() => setLoaded(true)}
          data-loaded={loaded ? 'true' : 'false'}
          className="h-full w-full object-cover transition-opacity duration-300"
        />
      ) : (
        <div className="h-full w-full bg-white/5" aria-hidden />
      )}
    </div>
  );
}


