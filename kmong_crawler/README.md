## Kmong 공개 구인공고 크롤러 (동의 기반)

중요: 이 도구는 합법/약관 준수 및 명시적 동의를 전제로 합니다. 실제 운영 전, 크몽과의 합의 범위(허용 URL/수집 항목/요청 속도/보관 기간)를 재확인하세요.

### 요구 사항
- Python 3.10+
- Windows PowerShell 또는 bash

### 설치
```bash
cd kmong_crawler
python -m venv .venv
. .venv/Scripts/Activate.ps1  # PowerShell
pip install -r requirements.txt
python -m playwright install
```

### 실행 예시
```bash
python crawler.py \
  --start-url "https://example.com/list" \
  --list-item ".listing-item" \
  --title ".title" \
  --detail-link "a.detail" \
  --email-selectors ".email, a[href^=mailto:]" \
  --max-pages 3 \
  --delay-sec 1.0 \
  --out data.jsonl
```

선택자들은 사이트 구조에 맞게 조정해야 합니다. CSR 구조라면 Playwright가 실제 렌더링된 DOM에서 데이터를 수집합니다.

### 출력 형식
- JSONL(기본): 라인당 1 레코드
- CSV: `--csv` 플래그 사용

각 레코드 필드
- `title`: 공고 제목
- `url`: 상세 페이지 URL
- `emails`: 중복 제거된 이메일 목록
- `captured_at`: ISO 타임스탬프

### 안전/준수 체크리스트
- 동의 범위 내 수집(항목·목적·보관기간)
- 속도 제한(≤ 1–3 rps), 429/403 즉시 백오프
- 사용자 요청 시 삭제/옵트아웃 반영
- 감사 로그 유지(선택)

### 주의
이 도구는 **차단 회피 기법(캡차 우회, 비인가 API 호출, 헤더 위조 등)**을 포함하지 않습니다. 공식 허용된 범위에서만 사용하세요.

## 웹 UI 모드
```bash
. .venv/Scripts/Activate.ps1
uvicorn webapp:app --host 0.0.0.0 --port 8000 --reload
```

브라우저에서 `http://localhost:8000` 접속 후 폼에 파라미터를 입력해 실행하세요.




