"""src/ 조각을 합쳐 루트의 index.html, about.html 을 만든다. python3 build.py"""
import pathlib, re, hashlib
R=pathlib.Path(__file__).parent; S=R/'src'
lnb_univ=(S/'_lnb_univ.html').read_text()
logo=(S/'logo.svg').read_text(); wm=(S/'wm.svg').read_text()
header=(S/'_header.html').read_text().replace('__LOGO__',logo)
footer=(S/'_footer.html').read_text().replace('__WM__',wm).replace('__LOGO__',logo)
PAGES=[
 ('index.html','Campus &amp; Young Adult Ministries','SFC 대학청년사역부 — 캠퍼스와 교회, 삶의 모든 영역에서 펼쳐가는 학생신앙운동','',S/'_home_main.html',['assets/home.js']),
 ('about.html','대학청년사역부 소개 · Campus &amp; Young Adult Ministries','대학청년사역부는 SFC의 대학생 및 교회 대학청년부 사역 전반에 관한 정책을 수립하고 사역을 총괄하는 부서입니다.','대학청년사역부',S/'about.html',[]),
 ('people.html','섬기는 사람들 · Campus &amp; Young Adult Ministries','SFC 대학청년사역부를 섬기는 간사들을 소개합니다.','대학청년사역부',S/'people.html',['assets/people.js']),
 ('committee.html','대학사역위원회 · Campus &amp; Young Adult Ministries','전국 대학사역 현장의 목소리를 모아 SFC 대학사역의 방향을 함께 정합니다.','대학사역',S/'committee.html',[]),
 ('forum.html','대학사역포럼 · Campus &amp; Young Adult Ministries','시대적 변화와 대학생들의 삶과 문화를 이해하고, 대학사역의 방향과 전략을 함께 모색합니다.','대학사역',S/'forum.html',[]),
 ('forum-2026-fall.html','2026 가을 대학사역포럼 · Campus &amp; Young Adult Ministries','매력적인 공동체 만들기 — 지난 주 온 친구는 왜 다시 안 올까? 2026 가을 대학사역포럼 스케치','대학사역',S/'forum-2026-fall.html',[]),
]
def ver(f): return hashlib.md5((R/f).read_bytes()).hexdigest()[:8]
for out,title,desc,menu,main,js in PAGES:
    scripts=''.join(f'<script src="{j}?v={ver(j)}"></script>\n' for j in ['assets/site.js',*js])
    html=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<link rel="stylesheet" href="assets/site.css?v={ver('assets/site.css')}">
</head>
<body data-menu="{menu}">
{header}
{main.read_text().replace('__LNB__',re.sub(r'__CUR_(\w+)__',lambda m:' aria-current="page"' if out.startswith(m.group(1)) else '',lnb_univ))}
{footer}
{scripts}</body>
</html>
'''
    (R/out).write_text(html); print('built',out)
