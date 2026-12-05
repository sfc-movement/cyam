"""사이트 생성기. python3 build.py

1) src/ 조각을 합쳐 루트의 고정 페이지(index.html, about.html …)를 만든다.
2) content/forum/*.json (관리자 '글쓰기' 화면에서 저장한 글)로
   - 게시글 페이지 forum-<slug>.html
   - 게시판 목록 forum.html
   - 홈 소식판용 assets/posts.js
   를 만든다.
GitHub Actions(.github/workflows/build.yml)가 저장할 때마다 자동으로 실행한다.
"""
import pathlib, re, hashlib, json, html

R = pathlib.Path(__file__).parent
S = R / 'src'
SITE = 'Campus &amp; Young Adult Ministries'

try:
    import markdown as _md
    def md(text):
        return _md.markdown(text or '', extensions=['nl2br'])
except ImportError:  # 간이 변환(굵게·링크·문단)
    def md(text):
        out = []
        for para in re.split(r'\n\s*\n', (text or '').strip()):
            p = html.escape(para)
            p = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', p)
            p = re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', p)
            out.append('<p>' + p.replace('\n', '<br>') + '</p>')
        return '\n'.join(out)

def md_inline(text):
    s = md(text).strip()
    return re.sub(r'^<p>(.*)</p>$', r'\1', s, flags=re.S)

def md_paras(text, cls):
    return md(text).replace('<p>', f'<p class="{cls}">') if (text or '').strip() else ''

e = lambda s: html.escape(str(s or ''), quote=True)

def ver(f):
    return hashlib.md5((R / f).read_bytes()).hexdigest()[:8]

lnb_univ = (S / '_lnb_univ.html').read_text()
lnb_union = (S / '_lnb_union.html').read_text()
logo = (S / 'logo.svg').read_text(); wm = (S / 'wm.svg').read_text()
header = (S / '_header.html').read_text().replace('__LOGO__', logo)
footer = (S / '_footer.html').read_text().replace('__WM__', wm).replace('__LOGO__', logo)

ARR = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>'
ARL = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4"/></svg>'
DOWN = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M3 13h10"/></svg>'
WEEK = '월화수목금토일'
OFF = ' class="off"'

SITE_URL = 'https://sfc-movement.github.io/cyam/'

def page(out, title, desc, menu, main, js=(), og_image=''):
    scripts = ''.join(f'<script src="{j}?v={ver(j)}"></script>\n' for j in ['assets/site.js', *js])
    main = main.replace('__LNB__', re.sub(r'__CUR_([\w-]+)__',
        lambda m: ' aria-current="page"' if out.startswith(m.group(1)) else '', lnb_univ))
    main = main.replace('__LNB_UNION__', re.sub(r'__CUR_([\w-]+)__',
        lambda m: ' aria-current="page"' if out == f'{m.group(1)}.html' else '', lnb_union))
    img = og_image or 'assets/img/og-default.jpg'
    og_dim = ''
    if not img.startswith('http'):
        rel_img = img.removeprefix('/cyam/').lstrip('./')
        q = f'?v={ver(rel_img)}' if (R / rel_img).exists() else ''
        img = SITE_URL + rel_img + q
        if rel_img == 'assets/img/og-default.jpg':
            og_dim = '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">'
    og = (f'\n<meta property="og:type" content="website">\n<meta property="og:url" content="{SITE_URL}{"" if out == "index.html" else out}">'
          f'\n<meta property="og:image" content="{e(img)}">{og_dim}\n<meta name="twitter:card" content="summary_large_image">')
    (R / out).write_text(f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">{og}
<link rel="icon" href="assets/img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<meta name="theme-color" content="#27509b">
<link rel="stylesheet" href="assets/fonts/pretendard/pretendard.css">
<link rel="stylesheet" href="assets/site.css?v={ver('assets/site.css')}">
</head>
<body data-menu="{menu}">
{header}
{main}
{footer}
{scripts}</body>
</html>
''')
    print('built', out)

# ── 게시글 ──────────────────────────────────────────────
def rel(v):
    """글쓰기 화면이 저장한 '/cyam/assets/…' 경로를 페이지 기준 상대 경로로."""
    if isinstance(v, dict): return {k: rel(x) for k, x in v.items()}
    if isinstance(v, list): return [rel(x) for x in v]
    if isinstance(v, str):
        v = re.sub(r'\(/cyam/', '(', v)
        return v[len('/cyam/'):] if v.startswith('/cyam/') else v
    return v

def load_posts():
    posts = []
    for f in sorted((R / 'content' / 'forum').glob('*.json')):
        d = rel(json.loads(f.read_text()))
        if d.get('draft'):
            continue
        d['slug'] = re.sub(r'[^a-z0-9-]+', '-', (d.get('slug') or f.stem).lower()).strip('-') or f.stem
        d['href'] = f"forum-{d['slug']}.html"
        posts.append(d)
    posts.sort(key=lambda d: str(d.get('date', '')), reverse=True)
    return posts

def fmt_date(d, week=False):
    m = re.match(r'(\d{4})-(\d{2})-(\d{2})', str(d or ''))
    if not m:
        return e(d)
    s = f'{m[1]}.{m[2]}.{m[3]}'
    if week:
        import datetime
        s += f'({WEEK[datetime.date(int(m[1]), int(m[2]), int(m[3])).weekday()]})'
    return s

def small(t):
    return f'<small>{e(t)}</small>' if t else ''

def render_session(s):
    photos = [p for p in (s.get('photos') or []) if p.get('image')]
    if photos:
        cls = ' two' if len(photos) > 1 and not s.get('half') else ''
        imgs = ''.join(f'<img src="{e(p["image"])}" alt="{e(p.get("alt"))}" loading="lazy">'
                       for p in (photos[:2] if not s.get('half') else photos[:1]))
        ph = f'<div class="ses-photo{cls}">{imgs}</div>'
    elif s.get('half'):
        ph = f'<div class="ses-photo"><div class="nophoto">{e(s.get("title"))}</div></div>'
    else:
        ph = ''
    pts = ''.join(f'<li><span>{md_inline(p)}</span></li>' for p in (s.get('points') or []) if str(p).strip())
    return f'''<section class="ses">
      {ph}
      <div class="ses-b">
        <h3>{e(s.get("title"))}</h3>
        {f'<p class="by">{e(s["byline"])}</p>' if s.get("byline") else ''}
        {md_paras(s.get("body"), "t")}
        {f'<ul class="pts">{pts}</ul>' if pts else ''}
        {f'<p class="quote">{e(s["quote"])}</p>' if s.get("quote") else ''}
        {md_paras(s.get("after"), "t")}
      </div>
    </section>'''

def render_post(d):
    """포럼·모임 스케치: 사진 중심 문법(CLAUDE.md '페이지 문법 두 갈래').
    꽉 찬 사진 첫 화면 → 따라오는 탭 → 개요(표지+순서) → 묶음마다 글과 큰 사진을 번갈아 → 마치며 → 사진 넘김."""
    hero_img = d.get('hero') or d.get('thumbnail') or ''
    files = [f for f in (d.get('files') or []) if f.get('file')]
    pics = [g for g in (d.get('gallery') or []) if g.get('image')]
    br = lambda t: '<br>'.join(e(x) for x in (t or '').split('\n'))

    def dl(f, cls, inner):
        name = f.get('download_name') or f['file'].split('/')[-1]
        return f'<a class="{cls}" href="{e(f["file"])}" download="{e(name)}">{inner}</a>'

    btns = ''
    if files:
        lab = '자료집 받기' if '자료집' in (files[0].get('label') or '') else (files[0].get('label') or '자료 받기')
        btns += dl(files[0], 'piece go', DOWN + e(lab))
    if pics:
        btns += '<a class="piece go2" href="#gallery">' + ('사진 넘겨 보기' if d.get('gallery_shape') == 'square' else '현장 사진 보기') + '</a>'
    when = d.get('when') or fmt_date(d.get('date'), True)
    meta = ' · '.join(e(x) for x in [when, d.get('place')] if x)
    bg = f'<img class="cf-hero-bg" src="{e(hero_img)}" alt="{e(d.get("thumbnail_alt") or d.get("title"))}">' if hero_img else ''
    sub = f'<p class="cf-meta">{e(d["theme_sub"])}</p>' if d.get('theme_sub') else ''
    hero = f'''<section class="cf-hero cf-hero-ph{'' if hero_img else ' noimg'}">
    {bg}
    <div class="in">
      <p class="fx-kicker">{e(d.get('title'))}</p>
      <h1>{e(d.get('theme_title') or d.get('title'))}</h1>
      {sub}
      <p class="fx-meta">{meta}</p>
      {f'<div class="btns">{btns}</div>' if btns else ''}
    </div>
  </section>'''

    # 묶음 나누기: group 이 있는 글에서 새 묶음. in_overview 글은 개요 설명으로 보낸다.
    ov_extra, blocks = [], []
    for s in d.get('sessions') or []:
        if s.get('in_overview'):
            ov_extra.append(s)
            continue
        if s.get('group') or not blocks:
            t = s.get('group') or d.get('sessions_title') or '사역 스케치'
            blocks.append({'title': t, 'intro': s.get('group_intro'), 'tab': s.get('group_tab') or t, 'items': []})
        blocks[-1]['items'].append(s)

    facts = ''.join(f'<div{OFF if p.get("skipped") else ""}><dt>{e(p.get("name"))}</dt><dd>{e(p.get("note"))}</dd></div>'
                    for p in d.get('program') or [])
    host = f'<p class="fx-host">주최 · {e(d["host"])}</p>' if d.get('host') else ''
    ov_right = f'<div><h3 class="fx-h3">{e(d.get("program_title") or "프로그램 순서")}</h3><dl class="fx-list">{facts}</dl>{host}</div>' if facts else ''
    cover = f'<figure class="fx-cover"><img src="{e(d["cover"])}" alt="{e(d.get("cover_alt") or d.get("title"))}" loading="lazy"></figure>' if d.get('cover') else ''
    lede = f'<p>{md_inline(d["lede"])}</p>' if d.get('lede') else ''
    extra = ''.join(f'<p>{md_inline(s["body"])}</p>' for s in ov_extra if s.get('body'))
    ovgrid = f'<div class="fx-ov{"" if cover else " solo"}">{cover}{ov_right}</div>' if (cover or ov_right) else ''
    overview = f'''<section class="cf-sec" id="overview" aria-labelledby="ov-h">
    <div class="in">
      <div class="cf-head"><h2 id="ov-h">{br(d.get('overview_title') or d.get('place') or '한눈에 보기')}</h2><div class="cf-p">{lede}{extra}</div></div>
      {ovgrid}
    </div>
  </section>'''

    def photo_of(s):
        return next((p for p in s.get('photos') or [] if p.get('image') and p['image'] != hero_img), None)

    def row(s, rev):
        ph = photo_of(s)
        pts = ''.join(f'<li>{md_inline(p)}</li>' for p in s.get('points') or [])
        head = (f'<p class="fx-by">{e(s["byline"])}</p>' if s.get('byline') else '') + f'<h3>{e(s.get("title"))}</h3>'
        rest = ((f'<p>{md_inline(s["body"])}</p>' if s.get('body') else '')
                + (f'<ul class="fx-pts">{pts}</ul>' if pts else '')
                + (f'<p class="fx-q">{e(s["quote"])}</p>' if s.get('quote') else '')
                + (f'<p>{md_inline(s["after"])}</p>' if s.get('after') else ''))
        if not ph:
            return f'<article class="cf-row nophoto"><div>{head}</div><div>{rest}</div></article>'
        cls = 'cf-row' + (' rev' if rev else '') + ('' if s.get('half') else ' fx-big')
        return (f'<article class="{cls}"><figure><img src="{e(ph["image"])}" alt="{e(ph.get("alt"))}" loading="lazy"></figure>'
                f'<div>{head}{rest}</div></article>')

    tabs, secs = ['<a href="#overview">개요</a>'], []
    for bi, bl in enumerate(blocks, 1):
        rows, k = [], 0
        for s in bl['items']:
            rows.append(row(s, k % 2 == 1))
            if photo_of(s):
                k += 1
        intro = f'<p>{e(bl["intro"])}</p>' if bl.get('intro') else ''
        tabs.append(f'<a href="#b{bi}">{e(bl["tab"])}</a>')
        secs.append(f'''<section class="cf-sec" id="b{bi}" aria-labelledby="b{bi}-h">
    <div class="in">
      <div class="cf-head"><h2 id="b{bi}-h">{e(bl['title'])}</h2><div class="cf-p">{intro}</div></div>
      <div class="cf-rows">{''.join(rows)}</div>
    </div>
  </section>''')
        if bi == 1 and d.get('band'):
            secs.append(f'<figure class="cf-band"><img src="{e(d["band"])}" alt="{e(d.get("band_alt"))}" loading="lazy"></figure>')

    closing = ''
    if (d.get('closing') or '').strip() or d.get('questions'):
        qs = ''.join(f'<div><dt>{e(q.get("title"))}</dt><dd>{e(q.get("text"))}</dd></div>' for q in d.get('questions') or [])
        qi = f'<p class="fx-qi">{e(d["questions_intro"])}</p>' if d.get('questions_intro') else ''
        qblock = f'<div class="fx-qs"><h3 class="fx-h3">{e(d.get("questions_title") or "나눔 질문")}</h3>{qi}<dl class="fx-list">{qs}</dl></div>' if qs else ''
        tabs.append('<a href="#close">마치며</a>')
        closing = f'''<section class="cf-sec" id="close" aria-labelledby="cl-h">
    <div class="in">
      <div class="cf-head"><h2 id="cl-h">{e(d.get('closing_title') or '마치며')}</h2><div class="cf-p">{md(d.get('closing') or '')}</div></div>
      {qblock}
    </div>
  </section>'''

    LA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>'
    RA = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>'
    gal = ''
    if pics:
        gt = d.get('gallery_title') or '현장 사진'
        tabs.append(f'<a href="#gallery">{e(gt)}</a>')
        shots = ''.join(f'<figure class="cf-shot{" on" if i == 1 else ""}"><img src="{e(g["image"])}" alt="{e(g.get("alt"))}" loading="lazy"></figure>'
                        for i, g in enumerate(pics))
        sq = ' square' if d.get('gallery_shape') == 'square' else ''
        gal = f'''<div class="in"><div class="cf-head"><h2 id="gl-h">{e(gt)}</h2><div class="cf-p"></div></div></div>
    <div class="cf-car{sq}" aria-labelledby="gl-h"><div class="cf-track" id="cftrack">{shots}</div></div>
    <div class="in"><div class="cf-ctrl"><button type="button" id="cfprev" aria-label="이전 사진">{LA}</button><span class="cf-count" id="cfcount">{min(2, len(pics))} / {len(pics)}</span><button type="button" id="cfnext" aria-label="다음 사진">{RA}</button></div></div>'''

    dls = ''.join(dl(f, 'fx-dl', DOWN + f'<span><b>{e(f.get("label") or "자료 받기")}</b>'
                     + (f'<small>{e(f["desc"])}</small>' if f.get('desc') else '') + '</span>') for f in files)
    ai = ''
    if d.get('ai_notice'):
        txt = d.get('ai_text') or '이 글은 생성형 AI(Claude)를 활용해 요약·정리했습니다. 요약 과정에서 발표자의 의도와 다르게 표현된 부분이 있을 수 있습니다.'
        ai = f'<aside class="ai-note" aria-label="AI 활용 고지"><b>AI 활용 고지</b>{md(txt)}</aside>'

    return f'''<main id="main" class="cf fx">
  {hero}
  <nav class="cf-tabs" aria-label="스케치 바로가기"><div class="in">{''.join(tabs)}</div></nav>
  {overview}
  {chr(10).join(secs)}
  {closing}
  <section class="cf-sec" id="gallery" aria-label="사진과 자료">
    {gal}
    <div class="in">
      {dls}
      {ai}
      <a class="back piece" href="forum.html">{ARL}대학사역포럼 목록</a>
    </div>
  </section>
</main>'''


def render_list(posts):
    if not posts:
        return '<p class="empty">아직 올린 글이 없습니다.</p>'
    cards = []
    for d in posts:
        thumb = d.get('thumbnail') or d.get('cover') or ''
        img = f'<img src="{e(thumb)}" alt="{e(d.get("thumbnail_alt") or d.get("title"))}" loading="lazy">' if thumb else '<span class="bcard-noimg" aria-hidden="true"></span>'
        place = (d.get('place') or '').split(' ')[0]
        cards.append(f'''<a class="bcard" href="{d["href"]}">
        {img}
        <div class="bcard-b">
          <div class="bmeta"><span class="bchip piece">{e(d.get("category") or "포럼 스케치")}</span><span>{fmt_date(d.get("date"), True)}</span>{f"<span>{e(place)}</span>" if place else ""}</div>
          <h2>{e(d.get("title"))}</h2>
          {f'<p>{e(d["summary"])}</p>' if d.get("summary") else ''}
          <span class="more">글 보기{ARR}</span>
        </div>
      </a>''')
    return '\n      '.join(cards)

# ── 실행 ────────────────────────────────────────────────
posts = load_posts()

(R / 'assets' / 'posts.js').write_text(
    '/* build.py 가 content/forum 에서 자동 생성. 직접 고치지 않는다. */\nwindow.POSTS=' +
    json.dumps([{'c': '대학사역포럼', 't': d.get('title'), 'd': fmt_date(d.get('date')), 'href': d['href']} for d in posts],
               ensure_ascii=False) + ';\n')

PAGES = [
 ('index.html', SITE, 'SFC 대학청년사역부 — 캠퍼스와 교회, 삶의 모든 영역에서 펼쳐가는 학생신앙운동', '', S/'_home_main.html', ['assets/posts.js', 'assets/resources.js', 'assets/home.js']),
 ('about.html', f'대학청년사역부 소개 · {SITE}', '대학청년사역부는 SFC의 대학생 및 교회 대학청년부 사역 전반에 관한 정책을 수립하고 사역을 총괄하는 부서입니다.', '대학청년사역부', S/'about.html', []),
 ('people.html', f'섬기는 사람들 · {SITE}', 'SFC 대학청년사역부를 섬기는 간사들을 소개합니다.', '대학청년사역부', S/'people.html', ['assets/people.js']),
 ('committee.html', f'대학사역위원회 · {SITE}', '전국 대학사역 현장의 목소리를 모아 SFC 대학사역의 방향을 함께 정합니다.', '대학사역', S/'committee.html', []),
 ('field-committee.html', f'영역사역위원회 · {SITE}', '삶의 모든 영역에서 펼쳐지는 SFC 영역운동의 방향을 함께 세웁니다.', '영역사역', S/'field-committee.html', []),
 ('union.html', f'전국학생신앙운동 학원연합 · {SITE}', '전국 캠퍼스 운동원들이 함께 세워가는 전국학생신앙운동 학원연합입니다.', '대학사역', S/'union.html', []),
 ('union-members.html', f'위원 소개 · 전국학생신앙운동 학원연합 · {SITE}', '38대 학원연합 위원들을 소개합니다.', '대학사역', S/'union-members.html', ['assets/union-members.js']),
 ('union-banner.html', f'학원연합기치문·주력운동 · 전국학생신앙운동 학원연합 · {SITE}', '전국학생신앙운동 학원연합이 지향하는 기치문과 한 해의 주력운동을 소개합니다.', '대학사역', S/'union-banner.html', []),
 ('conf-53.html', f'제53회 전국SFC 대학생대회 스케치 · 우리가 사랑하자 · {SITE}', '2026년 6월 30일부터 7월 4일까지 호서대학교 아산캠퍼스에서 열린 제53회 전국SFC 대학생대회 「우리가 사랑하자」 스케치.', '대학사역', S/'conf-53.html', ['assets/sketch.js']),
 ('union-activities.html', f'모임 안내·사역 스케치 · 전국학생신앙운동 학원연합 · {SITE}', '전국학생신앙운동 학원연합의 다가오는 모임 안내와 함께한 사역 스케치를 모읍니다.', '대학사역', S/'union-activities.html', []),
]
for out, title, desc, menu, src, js in PAGES:
    page(out, title, desc, menu, src.read_text(), js, og_image='assets/img/conf/53/poster.jpg' if out == 'conf-53.html' else '')

page('forum.html', f'대학사역포럼 · {SITE}', '시대적 변화와 대학생들의 삶과 문화를 이해하고, 대학사역의 방향과 전략을 함께 모색합니다.',
     '대학사역', (S/'forum.html').read_text().replace('__POSTLIST__', render_list(posts)))

live = {d['href'] for d in posts}
for old in R.glob('forum-*.html'):
    if old.name not in live:
        old.unlink(); print('removed', old.name)
for d in posts:
    page(d['href'], f'{e(d.get("title"))} · {SITE}', e(d.get('summary') or d.get('title')), '대학사역',
         render_post(d), ['assets/sketch.js'], og_image=d.get('thumbnail') or '')

# ── 학생사역연구소 · 학생사역자료 (content/resources/*.json → 카드 페이지) ──────
LAB = '학생사역연구소'

def lab_lnb(cur):
    items = [('학생사역진', None), ('학생사역 연구', None), ('학생사역자료', 'resources.html')]
    out = []
    for t, href in items:
        if href:
            out.append(f'<a class="piece" href="{href}"{" aria-current=\"page\"" if cur == t else ""}>{t}</a>')
        else:
            out.append(f'<a class="piece soon" href="#" data-soon="{t}">{t}</a>')
    return '      <nav class="lnb" aria-label="학생사역연구소 메뉴">\n        ' + '\n        '.join(out) + '\n      </nav>'

def lab_hero(h1, crumbs, extra=''):
    cr = ''.join(f'<span>›</span><a href="{h}">{t}</a>' if h else f'<span>›</span><span>{t}</span>' for t, h in crumbs)
    return f'''  <section class="sub-hero">
    <div class="in">
      <nav class="crumb" aria-label="현재 위치"><a href="index.html">홈</a>{cr}</nav>
      <h1>{h1}</h1>{extra}
{lab_lnb('학생사역자료')}
    </div>
  </section>'''

def load_res(folder='resources', prefix='res-'):
    out = []
    for f in sorted((R / 'content' / folder).glob('*.json')):
        d = json.loads(f.read_text()); d['href'] = f'{prefix}{d["slug"]}.html'; out.append(d)
    return sorted(out, key=lambda d: d.get('order', 99))

def res_face(d, size, cls):
    if d.get('author_photo'):
        return f'<img class="{cls}" src="{e(d["author_photo"])}" alt="" width="{size}" height="{size}" loading="lazy">'
    return f'<span class="{cls} mark" aria-hidden="true">{logo}</span>'

def render_res(d, hero=None, back=('resources.html', '학생사역자료 목록')):
    chips = ''.join(f'<li><a href="#ch-{i}">{e(c["title"])}</a></li>' for i, c in enumerate(d['chapters'], 1))
    body = []
    for i, ch in enumerate(d['chapters'], 1):
        body.append(f'    <h2 class="rchap" id="ch-{i}">{e(ch["title"])}</h2>')
        for c in ch['cards']:
            body.append(f'''    <section class="rcard{' key' if c.get('key') else ''}">
      <h3>{e(c['title'])}</h3>
      {c['html']}
    </section>''')
    n = sum(len(c['cards']) for c in d['chapters'])
    extra = f'''
      <p class="rby"><span class="piece">{e(d.get('kind', '자료'))}</span>{e(d.get('author', ''))} · 카드 {n}장</p>'''
    head_parts = []
    if d.get('summary'):
        head_parts.append(f'      <p class="rsum">{e(d["summary"])}</p>')
    if chips:
        head_parts.append(f'      <ul class="rtoc">{chips}</ul>')
    rhead = ('    <section class="rhead" aria-label="요약과 목차">\n' + '\n'.join(head_parts) + '\n    </section>\n') if head_parts else ''
    return f'''<main>
{hero(e(d['title']), extra) if hero else lab_hero(e(d['title']), [(LAB, None), ('학생사역자료', 'resources.html')], extra)}
  <div class="in rdeck">
{rhead}{chr(10).join(body)}
    <footer class="rcard rend">
      {res_face(d, 96, 'rend-ph')}
      <p class="rend-sign">{e(d.get('author', ''))}</p>
      <p class="rend-t">함께 읽어 주셔서 고맙습니다.</p>
    </footer>
    <a class="back piece" href="{back[0]}">{ARL}{back[1]}</a>
  </div>
</main>'''

def render_res_list(items):
    cards = []
    for d in items:
        n = sum(len(c['cards']) for c in d['chapters'])
        cards.append(f'''<a class="rtile" href="{d['href']}">
        {res_face(d, 64, 'rtile-ph')}
        <div class="rtile-b">
        <span class="rmeta"><span class="bchip piece">{e(d.get('kind', '자료'))}</span><span>카드 {n}장</span></span>
        <h2>{e(d['title'])}</h2>
        <p>{e(d['summary'])}</p>
        <span class="rtile-by">{e(d.get('author', ''))}</span>
        <span class="more">자료 보기{ARR}</span>
        </div>
      </a>''')
    return f'''<main>
{lab_hero('학생사역자료', [(LAB, None)])}
  <div class="in">
    <p class="rlead">학생사역에 필요한 강의안과 자료들을 볼 수 있는 공간입니다.</p>
    <div class="rlist">
      {chr(10).join('      ' + c for c in cards).strip()}
    </div>
  </div>
</main>'''

BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 10.5h6"/></svg>'

def load_books():
    out = [json.loads(f.read_text()) for f in sorted((R / 'content' / 'textbooks').glob('*.json'))]
    return sorted([b for b in out if b.get('title') and b.get('url')], key=lambda b: b.get('order', 99))

res = load_res()
page('resources.html', f'학생사역자료 · {SITE}', '학생사역에 필요한 강의안과 자료들을 볼 수 있는 공간입니다.', LAB, render_res_list(res))
live_r = {d['href'] for d in res}
for old in R.glob('res-*.html'):
    if old.name not in live_r:
        old.unlink(); print('removed', old.name)
for d in res:
    page(d['href'], f'{e(d["title"])} · 학생사역자료 · {SITE}', e(d['summary']), LAB, render_res(d))


# ── 대학사역 · 대학사역자료 (content/textbooks/*.json → 교재 카드, 파일은 구글 드라이브) ──
def render_univ_res():
    books = []
    for b in load_books():
        cov = (f'<img class="btile-cv" src="{e(rel(b["cover"]))}" alt="" width="66" height="90" loading="lazy">' if b.get('cover')
               else f'<span class="btile-cv none" aria-hidden="true">{BOOK}</span>')
        meta = ''.join(f'<span>{e(x)}</span>' for x in (b.get('target'), b.get('format')) if x)
        maker = f'<span class="rtile-by">제작 · {e(b["maker"])}</span>' if b.get('maker') else ''
        books.append(f'''<a class="rtile btile" href="{e(b['url'])}" target="_blank" rel="noopener">
        {cov}
        <div class="rtile-b">
        <span class="rmeta"><span class="bchip piece">교재</span>{meta}</span>
        <h2>{e(b['title'])}</h2>
        <p>{e(b.get('summary', ''))}</p>
        {maker}
        <span class="more">드라이브에서 열기{ARR}</span>
        </div>
      </a>''')
    return f'''<main>
  <section class="sub-hero">
    <div class="in">
      <nav class="crumb" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><span>대학사역</span></nav>
      <h1>대학사역자료</h1>
__LNB__
    </div>
  </section>
  <div class="in">
    <div class="board-top"><p>캠퍼스 현장에서 쓰는 글과 교재입니다. 교재 파일은 구글 드라이브에서 새 창으로 열립니다.</p><a class="write" href="admin/#/collections/textbooks/new" rel="nofollow"><svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13l1-3.5L11 2.5l2.5 2.5L6.5 12z M9.5 4l2.5 2.5"/></svg>교재 올리기</a></div>
    {univ_articles_html()}
    <h2 class="rsec" id="textbooks">교재</h2>
    <div class="rlist">
      {chr(10).join('      ' + c for c in books).strip() or '<p class="rsec-d">준비 중입니다.</p>'}
    </div>
  </div>
</main>'''

UNIV_ART = load_res('articles', 'univ-art-')

def univ_articles_html():
    if not UNIV_ART:
        return ''
    cards = []
    for d in UNIV_ART:
        n = sum(len(c['cards']) for c in d['chapters'])
        cards.append(f'''<a class="rtile" href="{d['href']}">
        {res_face(d, 64, 'rtile-ph')}
        <div class="rtile-b">
        <span class="rmeta"><span class="bchip piece">{e(d.get('kind', '글'))}</span><span>카드 {n}장</span></span>
        <h2>{e(d['title'])}</h2>
        <p>{e(d['summary'])}</p>
        <span class="rtile-by">{e(d.get('author', ''))}</span>
        <span class="more">글 읽기{ARR}</span>
        </div>
      </a>''')
    return f'''<h2 class="rsec" id="articles">게시글</h2>
    <div class="rlist">
      {chr(10).join('      ' + c for c in cards).strip()}
    </div>'''

def univ_hero(h1, extra):
    return f'''  <section class="sub-hero">
    <div class="in">
      <nav class="crumb" aria-label="현재 위치"><a href="index.html">홈</a><span>›</span><span>대학사역</span><span>›</span><a href="univ-resources.html">대학사역자료</a></nav>
      <h1>{h1}</h1>{extra}
__LNB__
    </div>
  </section>'''

page('univ-resources.html', f'대학사역자료 · {SITE}', '캠퍼스 현장에서 쓰는 교재와 자료입니다.', '대학사역', render_univ_res())

for old in R.glob('univ-art-*.html'):
    if old.name not in {d['href'] for d in UNIV_ART}:
        old.unlink(); print('removed', old.name)
for d in UNIV_ART:
    page(d['href'], f'{e(d["title"])} · 대학사역자료 · {SITE}', e(d['summary']), '대학사역',
         render_res(d, hero=univ_hero, back=('univ-resources.html', '대학사역자료 목록')))

# ── 홈 '자료' 탭용 assets/resources.js (대학사역자료·학생사역자료·교재) ──
def _ym(d): return (d or '')[:7].replace('-', '.')
_res = ([{'c': '대학사역자료', 't': d['title'], 'd': _ym(d.get('date')), 'href': d['href'], 'k': d.get('date', '')} for d in UNIV_ART]
        + [{'c': '대학사역자료', 't': f"{b['title']} (교재)", 'd': '교재', 'href': b['url'], 'k': ''} for b in load_books()]
        + [{'c': '학생사역자료', 't': d['title'], 'd': _ym(d.get('date')), 'href': d['href'], 'k': d.get('date', '')} for d in res])
for x in _res: x.pop('k')
(R / 'assets' / 'resources.js').write_text(
    '/* build.py 가 content/articles · textbooks · resources 에서 자동 생성. 직접 고치지 않는다. */\nwindow.RES=' +
    json.dumps(_res, ensure_ascii=False) + ';\n')
# resources.js 가 바뀌었으니 홈을 다시 만들어 ?v= 캐시 번호를 맞춘다
for _p in PAGES:
    if _p[0] == 'index.html':
        page(_p[0], _p[1], _p[2], _p[3], _p[4].read_text(), _p[5])
