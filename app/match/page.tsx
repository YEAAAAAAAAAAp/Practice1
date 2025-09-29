"use client";
import { useMemo, useState } from 'react';
import type { Actor, AgeRange, ProjectInput } from '@/lib/types';
import actorsData from '@/data/actors.json';
import { computeMatchScore } from '@/lib/match';
import ActorCard from '@/components/ActorCard';

const allGenres = ["드라마","멜로","스릴러","액션","코미디","광고","뮤직비디오","극영화","누아르"];
const allTones = ["담백","섬세","거친","다크","경쾌","유쾌","몽환","감성","차분","묵직"];
const allTags = Array.from(new Set((actorsData as Actor[]).flatMap(a => a.tags)));

export default function MatchPage() {
  const [project, setProject] = useState<ProjectInput>({
    genres: [],
    tones: [],
    age_range: undefined,
    targetHeight: undefined,
    heightTolerance: 5,
    city: '',
    tags: [],
  });
  const [sortBy, setSortBy] = useState<'score'|'name'>('score');

  const list = useMemo(() => {
    const withScore = (actorsData as Actor[]).map(a => ({ actor: a, score: computeMatchScore(a, project) }));
    const sorted = sortBy === 'name'
      ? withScore.sort((x, y) => x.actor.name.localeCompare(y.actor.name))
      : withScore.sort((x, y) => y.score - x.score);
    return sorted;
  }, [project, sortBy]);

  return (
    <main className="grid grid-cols-1 gap-6 md:grid-cols-3">
      <div className="space-y-4 md:col-span-1">
        <h1 className="text-2xl font-semibold">매칭</h1>
        <Panel>
          <Field label="장르">
            <CheckboxGroup options={allGenres} values={project.genres} onChange={(v)=>setProject(p=>({...p, genres:v}))} />
          </Field>
          <Field label="톤">
            <CheckboxGroup options={allTones} values={project.tones} onChange={(v)=>setProject(p=>({...p, tones:v}))} />
          </Field>
          <Field label="연령대">
            <Select value={project.age_range ?? ''} onChange={(v)=>setProject(p=>({...p, age_range: v as AgeRange || undefined}))}
              options={[['','모두'],['10s','10대'],['20s','20대'],['30s','30대'],['40s','40대'],['50s+','50대+']]} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="목표 키(cm)">
              <input type="number" className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm"
                value={project.targetHeight ?? ''} onChange={(e)=>setProject(p=>({...p, targetHeight: e.target.value ? Number(e.target.value) : undefined}))} />
            </Field>
            <Field label="허용 오차(cm)">
              <input type="number" className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm"
                value={project.heightTolerance ?? 5} onChange={(e)=>setProject(p=>({...p, heightTolerance: Number(e.target.value)}))} />
            </Field>
          </div>
          <Field label="촬영 도시">
            <input className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm" value={project.city || ''} onChange={(e)=>setProject(p=>({...p, city: e.target.value}))} />
          </Field>
          <Field label="필요 태그">
            <CheckboxGroup options={allTags} values={project.tags} onChange={(v)=>setProject(p=>({...p, tags:v}))} />
          </Field>
        </Panel>
        <Panel>
          <Field label="정렬">
            <Select value={sortBy} onChange={(v)=>setSortBy((v as 'score'|'name') || 'score')} options={[['score','점수'],['name','이름']]} />
          </Field>
        </Panel>
      </div>
      <div className="md:col-span-2">
        <div className="mb-3 text-sm text-gray-400">{list.length}명</div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {list.map(({actor, score}) => (
            <div key={actor.id} className="relative">
              <ActorCard actor={actor} />
              <div className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-1 text-xs ring-1 ring-white/10">score {score.toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-4">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-sm text-gray-300">{label}</div>
      {children}
    </div>
  );
}

function CheckboxGroup({ options, values, onChange }: { options: string[]; values: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = values.includes(opt);
        return (
          <button
            key={opt}
            onClick={() => onChange(active ? values.filter(v=>v!==opt) : [...values, opt])}
            className={`rounded-full px-3 py-1 text-xs ring-1 ${active ? 'bg-brand-600 ring-brand-500' : 'bg-white/5 ring-white/10'}`}
            aria-pressed={active}
          >{opt}</button>
        );
      })}
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <select value={value} onChange={(e)=>onChange(e.target.value)} className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm">
      {options.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
    </select>
  );
}


