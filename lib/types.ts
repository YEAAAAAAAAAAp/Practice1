export type Gender = 'M' | 'F' | 'Other';

export type AgeRange = '10s' | '20s' | '30s' | '40s' | '50s+';

export interface SocialLinks {
  instagram?: string;
  youtube?: string;
}

export interface Actor {
  id: string;
  slug: string;
  name: string;
  age_range: AgeRange;
  gender: Gender;
  city?: string;
  height_cm?: number;
  tags: string[];
  thumb: string; // public 경로
  previewVideo?: string; // public 경로
  stills: string[]; // public 경로들
  bio?: string;
  sns?: SocialLinks;
  contactEmail?: string;
}

export interface Director {
  id: string;
  slug: string;
  name: string;
  city?: string;
  preferredGenres: string[]; // 선호 장르
  preferredTones: string[]; // 선호 톤
  needs: string[]; // 캐스팅 니즈 태그
  thumb: string; // 카드 썸네일
  bio?: string; // 프로젝트 개요
  references?: string[]; // 레퍼런스 링크들
  sns?: SocialLinks;
  contactEmail?: string;
}

export interface ProjectInput {
  genres: string[];
  tones: string[];
  age_range?: AgeRange;
  targetHeight?: number; // cm
  heightTolerance?: number; // cm
  city?: string; // 촬영 도시
  tags: string[]; // 캐스팅 필요 태그
}

export interface PRPayload {
  name: string;
  email: string;
  message: string;
  toDirectorSlug?: string;
  toActorSlug?: string;
  fromSlug: string; // 보낸 주체 slug
  createdAt?: string;
}


