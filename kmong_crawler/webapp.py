import asyncio
from datetime import datetime
from typing import List, Optional

from fastapi import FastAPI, Request, Form
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from jinja2 import Environment, FileSystemLoader, select_autoescape

from crawler import crawl, parse_args, Posting


env = Environment(
    loader=FileSystemLoader("templates"),
    autoescape=select_autoescape(["html", "xml"]),
)

app = FastAPI(title="Kmong Crawler UI (consent-based)")
app.mount("/static", StaticFiles(directory="static"), name="static")


def render(name: str, **ctx) -> HTMLResponse:
    tpl = env.get_template(name)
    return HTMLResponse(tpl.render(**ctx))


@app.get("/", response_class=HTMLResponse)
def index():
    return render("index.html", now=datetime.utcnow().isoformat() + "Z")


@app.post("/run", response_class=HTMLResponse)
async def run(
    request: Request,
    start_url: str = Form(...),
    list_item: str = Form(...),
    title: str = Form(...),
    detail_link: str = Form(...),
    email_selectors: str = Form("a[href^=mailto:], .email"),
    max_pages: int = Form(3),
    delay_sec: float = Form(1.0),
    headless: Optional[bool] = Form(True),
):
    # FastAPI 폼 → argparse.Namespace 에 맞춰 가공
    class Args:
        pass

    a = Args()
    a.start_url = start_url
    a.list_item = list_item
    a.title = title
    a.detail_link = detail_link
    a.email_selectors = email_selectors
    a.max_pages = max_pages
    a.delay_sec = delay_sec
    a.out = "web-run.jsonl"
    a.csv = False
    a.headless = bool(headless)

    # CPU 바운드가 아니고, Playwright sync API를 사용하므로 스레드 풀로 실행
    records: List[Posting] = await asyncio.to_thread(crawl, a)

    # 간단한 테이블 렌더링
    return render("result.html", records=records, count=len(records))



