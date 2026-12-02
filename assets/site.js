/* 모든 페이지 공통: 메뉴(머리띠·메가메뉴·서랍·바닥 사이트맵)와 '준비 중' 알림.
   메뉴를 고칠 때는 이 MENU 배열만 고치면 된다. href 가 없으면 '준비 중'. */
window.SITE = (() => {
  const J = 'https://hanrimrnf-star.github.io/joy-letters/', F = 'https://sfc-movement.github.io/field/';
  const MENU = [
    {t:'대학청년사역부', d:'부서 소개와 섬기는 사람들', items:[{t:'대학청년사역부 소개', href:'about.html', own:1},{t:'섬기는 사람들', href:'people.html', own:1}]},
    {t:'대학사역', d:'캠퍼스 현장을 잇는 사역', items:[{t:'대학사역위원회', href:'committee.html', own:1},{t:'대학사역자료', href:'univ-resources.html', own:1},{t:'대학사역포럼', href:'forum.html', own:1},{t:'대학생대회', kids:[{t:'전국SFC 대학생대회'},{t:'각 U별 대학생대회', href:'https://hanrimrnf-star.github.io/sfc-winter/'}]},{t:'전국 학원연합 학생신앙운동', href:'union.html', own:1}]},
    {t:'청년사역', d:'교회 대학청년부와 함께', items:[{t:'청년사역자료'},{t:'청년사역자세미나'},{t:'청년과 SFC'}]},
    {t:'영역사역', d:'삶의 모든 영역에서 하나님의 주권을', items:[{t:'영역사역위원회', href:'field-committee.html', own:1},{t:'영역운동자료', href:F+'about/'},{t:'영역협의체', href:F}]},
    {t:'학생사역연구소', d:'학생사역을 연구하고 정리합니다', items:[{t:'학생사역진'},{t:'학생사역 연구'},{t:'학생사역자료', href:'resources.html', own:1}]}
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = (i, cls='') => i.href
    ? `<a class="${cls}${i.own?'':' ext'}" href="${esc(i.href)}">${esc(i.t)}</a>`
    : `<a class="${cls} soon" href="#" data-soon="${esc(i.t)}">${esc(i.t)}</a>`;

  // 하위메뉴 한 줄: kids 가 있으면 묶음 제목 + 들여쓴 하위 목록
  const row = i => i.kids
    ? `<li class="grp"><span class="grp-t">${esc(i.t)}</span><ul>${i.kids.map(k => `<li>${link(k)}</li>`).join('')}</ul></li>`
    : `<li>${link(i)}</li>`;
  const top = document.getElementById('top'), gnb = document.getElementById('gnb');
  const here = document.body.dataset.menu;
  gnb.innerHTML = MENU.map((m, i) => `<li${m.t===here?' class="on"':''}>
    <button type="button" class="gnb-t" aria-expanded="false" aria-controls="sub${i}">${esc(m.t)}</button>
    <ul class="sub" id="sub${i}">${m.items.map(row).join('')}</ul></li>`).join('');
  const items = [...gnb.children];
  // 강조 바: 모든 페이지에서 누른 메뉴로만 미끄러지듯 이동, 닫히면 숨김 (현재 페이지 메뉴는 파란 글씨로만 표시)
  const bar = document.createElement('li'); bar.className = 'gnb-bar'; bar.setAttribute('aria-hidden', 'true'); gnb.append(bar);
  let sel = null;
  const place = () => {
    const li = sel;
    items.forEach(x => x.classList.toggle('sel', x === sel));
    gnb.classList.toggle('picking', !!sel);
    if (!li) { bar.style.opacity = 0; return; }
    if (bar.style.opacity !== '1' && !bar.style.width) { bar.style.transition = 'none'; requestAnimationFrame(() => bar.style.transition = ''); }
    bar.style.left = li.offsetLeft + 'px'; bar.style.width = li.offsetWidth + 'px'; bar.style.opacity = 1;
  };
  const shut = li => { li.classList.remove('open'); li.firstElementChild.setAttribute('aria-expanded', 'false'); if (sel === li) { sel = null; place(); } };
  const closeAll = except => items.forEach(li => { if (li !== except) shut(li); });
  items.forEach(li => {
    const btn = li.firstElementChild; let t;
    const open = () => { clearTimeout(t); closeAll(li); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); };
    const close = () => { t = setTimeout(() => shut(li), 140); };
    li.addEventListener('mouseenter', open); li.addEventListener('mouseleave', close);
    btn.addEventListener('click', () => { if (sel === li) return shut(li); open(); sel = li; place(); });
    li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) close(); });
  });
  place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', e => { if (!gnb.contains(e.target)) closeAll(); });

  const drawer = document.getElementById('drawer'), burger = document.getElementById('burger');
  drawer.innerHTML = MENU.map(m => `<details name="drawer-menu"${m.t===here?' open':''}><summary>${esc(m.t)}</summary><ul>${m.items.map(row).join('')}</ul></details>`).join('');
  // 서랍 메뉴: 하나를 열면 나머지는 닫힘 (name 속성 미지원 브라우저 대비)
  const folds = [...drawer.querySelectorAll('details')];
  folds.forEach(d => d.addEventListener('toggle', () => { if (d.open) folds.forEach(o => { if (o !== d) o.open = false; }); }));
  burger.addEventListener('click', () => {
    const o = drawer.classList.toggle('open');
    burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? '메뉴 닫기' : '메뉴 열기');
  });

  document.getElementById('map').innerHTML = MENU.map(m => `<div><h4>${esc(m.t)}</h4>${m.items.flatMap(i => i.kids ? [{t:i.t, grp:1}, ...i.kids.map(k => ({...k, kid:1}))] : [i]).map(i => i.grp ? `<span class="grp-t">${esc(i.t)}</span>` : i.href ? `<a${i.kid?' class="kid"':''} href="${esc(i.href)}">${esc(i.t)}</a>` : `<a${i.kid?' class="kid"':''} href="#" data-soon="${esc(i.t)}">${esc(i.t)}</a>`).join('')}</div>`).join('');

  const toast = document.getElementById('toast'); let tt;
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-soon]'); if (!a) return; e.preventDefault();
    toast.textContent = `‘${a.dataset.soon}’ 페이지는 준비 중이에요`; toast.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200);
  });
  // 다른 사이트로 나가는 링크는 새 창으로: 영역협의체(field), 대학생대회 정보, 캠퍼스 찾기, SFC 공식 채널(홈페이지·인스타·유튜브)
  const NEWWIN = [F, 'https://hanrimrnf-star.github.io/sfc-winter/', 'https://campus.sfc.or.kr/',
    'https://sfc.or.kr/', 'https://www.sfc.or.kr/', 'https://drive.google.com/', 'https://www.instagram.com/', 'https://www.youtube.com/'];
  const newSel = NEWWIN.map(u => `a[href^="${u}"]`).join(',');
  const toNew = a => { a.target = '_blank'; a.rel = 'noopener'; };
  document.querySelectorAll(newSel).forEach(toNew);
  document.addEventListener('click', e => { const a = e.target.closest(newSel); if (a) toNew(a); }, true);
  const curTab = document.querySelector('.lnb [aria-current="page"]');
  if (curTab) curTab.scrollIntoView({ block: 'nearest', inline: 'center' });
  return {MENU, esc, link, row, J, F};
})();
