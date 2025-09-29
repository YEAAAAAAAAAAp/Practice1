import argparse
import csv
import json
import re
import sys
import time
from dataclasses import dataclass, asdict
from datetime import datetime
from typing import List, Optional, Set

from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type


# 이메일 정규식 (RFC 완벽 준수는 아님, 실무용 보강 패턴)
EMAIL_REGEX = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


@dataclass
class Posting:
    title: Optional[str]
    url: Optional[str]
    emails: List[str]
    captured_at: str


def now_iso() -> str:
    return datetime.utcnow().replace(microsecond=0).isoformat() + "Z"


def unique_emails(emails: List[str]) -> List[str]:
    seen: Set[str] = set()
    out: List[str] = []
    for e in emails:
        key = e.strip().lower()
        if key and key not in seen:
            seen.add(key)
            out.append(e.strip())
    return out


def extract_emails_from_text(text: str) -> List[str]:
    if not text:
        return []
    return unique_emails(EMAIL_REGEX.findall(text))


def parse_args() -> argparse.Namespace:
    p = argparse.ArgumentParser(description="Kmong-like job listing crawler (consent-based)")
    p.add_argument("--start-url", required=True, help="목록 시작 URL")
    p.add_argument("--list-item", required=True, help="목록 카드 CSS 선택자")
    p.add_argument("--title", required=True, help="제목 텍스트 CSS 선택자")
    p.add_argument("--detail-link", required=True, help="상세 이동 링크 CSS 선택자")
    p.add_argument("--email-selectors", default="a[href^=mailto:], .email", help="상세에서 이메일 텍스트가 담긴 CSS 선택자(콤마구분)")
    p.add_argument("--max-pages", type=int, default=3)
    p.add_argument("--delay-sec", type=float, default=1.0, help="페이지 간 대기 (초)")
    p.add_argument("--out", default="data.jsonl", help="출력 파일 (기본 JSONL)")
    p.add_argument("--csv", action="store_true", help="CSV로 저장")
    p.add_argument("--headless", action="store_true", help="브라우저 헤드리스 모드")
    return p.parse_args()


class RateLimitedError(Exception):
    pass


@retry(reraise=True,
       stop=stop_after_attempt(3),
       wait=wait_exponential(multiplier=1, min=2, max=10),
       retry=retry_if_exception_type(RateLimitedError))
def safe_goto(page, url: str):
    resp = page.goto(url, wait_until="domcontentloaded", timeout=30000)
    if resp and resp.status in (403, 429):
        raise RateLimitedError(f"blocked: {resp.status}")
    return resp


def crawl(args: argparse.Namespace) -> List[Posting]:
    from playwright.sync_api import sync_playwright

    results: List[Posting] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=args.headless)
        context = browser.new_context(
            locale="ko-KR",
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/125.0 Safari/537.36 (+contact: compliance@your.domain)"
            ),
        )
        page = context.new_page()

        list_url = args.start_url
        for _ in range(max(1, args.max_pages)):
            safe_goto(page, list_url)
            page.wait_for_timeout(500)

            items = page.query_selector_all(args.list_item)
            for it in items:
                title_el = it.query_selector(args.title)
                link_el = it.query_selector(args.detail_link)
                title = title_el.inner_text().strip() if title_el else None
                href = link_el.get_attribute("href") if link_el else None
                url = href
                emails: List[str] = []

                if url:
                    with context.new_page() as detail:
                        safe_goto(detail, url)
                        detail.wait_for_timeout(300)

                        # 선택자 기반 수집
                        for sel in [s.strip() for s in args.email_selectors.split(",") if s.strip()]:
                            for el in detail.query_selector_all(sel):
                                txt = (el.inner_text() or "") + " " + (el.get_attribute("href") or "")
                                emails.extend(extract_emails_from_text(txt))

                        # 전체 텍스트 보강 탐지 (선택자에 없을 경우 대비)
                        if not emails:
                            body_text = detail.inner_text()
                            emails.extend(extract_emails_from_text(body_text))

                emails = unique_emails(emails)
                results.append(Posting(title=title, url=url, emails=emails, captured_at=now_iso()))

            # 페이지네이션: '다음' 링크가 있으면 따르고, 없으면 중단
            next_candidates = [
                'a[rel="next"]',
                'a.next',
                'button[aria-label*="다음"]',
            ]
            next_href = None
            for sel in next_candidates:
                el = page.query_selector(sel)
                if el:
                    h = el.get_attribute("href")
                    if h:
                        next_href = h
                        break
            if not next_href:
                break
            list_url = next_href
            time.sleep(max(0.2, args.delay_sec))

        context.close()
        browser.close()
    return results


def write_output(records: List[Posting], out_path: str, as_csv: bool = False):
    if as_csv:
        with open(out_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=["title", "url", "emails", "captured_at"])
            writer.writeheader()
            for r in records:
                row = asdict(r)
                row["emails"] = ",".join(r.emails)
                writer.writerow(row)
    else:
        with open(out_path, "w", encoding="utf-8") as f:
            for r in records:
                f.write(json.dumps(asdict(r), ensure_ascii=False) + "\n")


def main():
    args = parse_args()
    try:
        records = crawl(args)
    except RateLimitedError as e:
        print(f"중단: {e}", file=sys.stderr)
        sys.exit(2)

    write_output(records, args.out, as_csv=args.csv)
    print(f"saved: {args.out} ({len(records)} records)")


if __name__ == "__main__":
    main()


