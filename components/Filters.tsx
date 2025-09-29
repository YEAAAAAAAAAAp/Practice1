"use client";
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

interface FiltersProps {
  total: number;
}

const genders = [
  { label: '모두', value: '' },
  { label: '여성', value: 'F' },
  { label: '남성', value: 'M' },
  { label: '기타', value: 'Other' },
];

const ages = [
  { label: '모두', value: '' },
  { label: '10대', value: '10s' },
  { label: '20대', value: '20s' },
  { label: '30대', value: '30s' },
  { label: '40대', value: '40s' },
  { label: '50대+', value: '50s+' },
];

export default function Filters({ total }: FiltersProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const [q, setQ] = useState<string>(searchParams.get('q') ?? '');
  const [gender, setGender] = useState<string>(searchParams.get('gender') ?? '');
  const [age, setAge] = useState<string>(searchParams.get('age') ?? '');

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (q) params.set('q', q); else params.delete('q');
    if (gender) params.set('gender', gender); else params.delete('gender');
    if (age) params.set('age', age); else params.delete('age');
    replace(`${pathname}?${params.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, gender, age]);

  const countLabel = useMemo(() => {
    return `${total}명`;
  }, [total]);

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex-1">
          <label className="mb-1 block text-sm text-gray-300" htmlFor="q">검색</label>
          <input
            id="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="이름/태그 검색"
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="이름 또는 태그 검색"
          />
        </div>
        <div className="sm:w-40">
          <label className="mb-1 block text-sm text-gray-300" htmlFor="gender">성별</label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="성별 필터"
          >
            {genders.map(g => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>
        <div className="sm:w-40">
          <label className="mb-1 block text-sm text-gray-300" htmlFor="age">연령대</label>
          <select
            id="age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            aria-label="연령대 필터"
          >
            {ages.map(a => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="text-sm text-gray-400">{countLabel}</div>
    </div>
  );
}


