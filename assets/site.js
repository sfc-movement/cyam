/* 모든 페이지 공통: 메뉴(머리띠·메가메뉴·서랍·바닥 사이트맵)와 '준비 중' 알림.
   메뉴를 고칠 때는 이 MENU 배열만 고치면 된다. href 가 없으면 '준비 중'. */
window.SITE = (() => {
  const J = 'https://hanrimrnf-star.github.io/joy-letters/', F = 'https://sfc-movement.github.io/field/';
  const MENU = [
    {t:'대학청년사역부', d:'부서 소개와 섬기는 사람들', items:[{t:'대학청년사역부 소개', href:'about.html', own:1},{t:'섬기는 사람들', href:'people.html', own:1}]},
    {t:'대학사역', d:'캠퍼스 현장을 잇는 사역', items:[{t:'대학사역위원회', href:'committee.html', own:1},{t:'대학사역자료', href:'univ-resources.html', own:1},{t:'대학사역포럼', href:'forum.html', own:1},{t:'대학생대회', kids:[{t:'전국SFC 대학생대회', href:'conf-53.html', own:1},{t:'각 U별 대학생대회', href:'https://hanrimrnf-star.github.io/sfc-winter/'}]},{t:'전국학생신앙운동 학원연합', href:'union.html', own:1}]},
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

  // 모든 페이지 공통: 제안 및 개선사항 플로팅 버튼 · 모달 (Google Apps Script → 시트 저장 + 메일 알림)
  const FB_URL = 'https://script.google.com/macros/s/AKfycbyt4G1ki2iC1COk8BoJ8qYYFnfSNKZ4t12It-piI1IADSE_niqD5sIhABPNFgHsqZ0b/exec';
  const fbWrap = document.createElement('div');
  fbWrap.className = 'fb-fab-wrap';
  fbWrap.innerHTML = `<button type="button" class="fb-fab" aria-haspopup="dialog" aria-controls="fb-modal">
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 4.5h12a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 16 15H8.5L4.5 18v-3H4a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 4 4.5Z"/>
      <path d="M6.8 8.7h6.4M6.8 11.5h4.2"/>
    </svg><span>제안·개선</span></button>`;
  const fbBg = document.createElement('div');
  fbBg.className = 'fb-backdrop';
  fbBg.id = 'fb-modal';
  fbBg.setAttribute('role', 'dialog');
  fbBg.setAttribute('aria-modal', 'true');
  fbBg.setAttribute('aria-labelledby', 'fb-title');
  fbBg.setAttribute('aria-hidden', 'true');
  fbBg.innerHTML = `<div class="fb-dialog">
    <div class="fb-bar" aria-hidden="true"></div>
    <div class="fb-scroll">
      <div class="fb-head">
        <h2 id="fb-title">제안 및 개선사항</h2>
        <button type="button" class="fb-close" aria-label="창 닫기">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg>
        </button>
      </div>
      <p class="fb-desc">홈페이지 이용 중 떠오른 제안이나 고칠 점을 남겨 주세요. 확인 후 반영하겠습니다.</p>
      <form class="fb-form" novalidate>
        <fieldset class="fb-field fb-cats-wrap">
          <legend>구분 <span class="fb-req" aria-hidden="true">*</span></legend>
          <div class="fb-cats">
            <label><input type="radio" name="category" value="제안·개선" checked><span>제안·개선</span></label>
            <label><input type="radio" name="category" value="오류 제보"><span>오류 제보</span></label>
            <label><input type="radio" name="category" value="자료 요청"><span>자료 요청</span></label>
            <label><input type="radio" name="category" value="기타"><span>기타</span></label>
          </div>
        </fieldset>
        <div class="fb-field">
          <label for="fb-msg">내용 <span class="fb-req" aria-hidden="true">*</span></label>
          <textarea id="fb-msg" name="message" rows="5" required maxlength="3000" placeholder="불편한 점, 보완할 내용, 바라는 기능 등을 자유롭게 적어 주세요."></textarea>
        </div>
        <div class="fb-row">
          <div class="fb-field">
            <label for="fb-name">이름 <span class="fb-opt">(선택)</span></label>
            <input id="fb-name" name="name" type="text" maxlength="60" autocomplete="name" placeholder="예: 홍길동">
          </div>
          <div class="fb-field">
            <label for="fb-contact">연락처 <span class="fb-opt">(선택)</span></label>
            <input id="fb-contact" name="contact" type="text" maxlength="100" placeholder="이메일 또는 전화번호">
          </div>
        </div>
        <input class="fb-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="fb-info">현재 보고 계신 페이지 주소가 함께 전달되며, 남겨주신 연락처는 답변 안내 용도로만 사용합니다.</p>
        <p class="fb-err" role="alert" hidden></p>
        <button type="submit" class="fb-submit">의견 보내기</button>
      </form>
      <div class="fb-done" hidden>
        <div class="fb-done-ico" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 8"/></svg>
        </div>
        <h3>소중한 의견을 받았어요</h3>
        <p>남겨주신 내용은 담당 간사가 확인해 반영하겠습니다.</p>
        <div class="fb-done-btns">
          <button type="button" class="fb-submit fb-done-close">닫기</button>
          <button type="button" class="fb-again">추가로 남기기</button>
        </div>
      </div>
    </div>
  </div>`;
  document.body.append(fbWrap, fbBg);

  const fbBtn = fbWrap.querySelector('.fb-fab');
  const fbCloseBtn = fbBg.querySelector('.fb-close');
  const fbForm = fbBg.querySelector('.fb-form');
  const fbMsg = fbBg.querySelector('#fb-msg');
  const fbErr = fbBg.querySelector('.fb-err');
  const fbSubmit = fbForm.querySelector('.fb-submit');
  const fbDone = fbBg.querySelector('.fb-done');
  const fbDesc = fbBg.querySelector('.fb-desc');
  let fbBusy = false;

  const fbReset = () => {
    fbForm.reset();
    fbErr.hidden = true;
    fbErr.textContent = '';
    fbForm.hidden = false;
    fbDesc.hidden = false;
    fbDone.hidden = true;
    fbSubmit.disabled = false;
    fbSubmit.textContent = '의견 보내기';
  };
  const fbOpen = () => {
    fbReset();
    fbBg.classList.add('open');
    fbBg.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => fbMsg.focus());
  };
  const fbClose = () => {
    if (!fbBg.classList.contains('open')) return;
    fbBg.classList.remove('open');
    fbBg.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    fbBtn.focus();
  };

  fbBtn.addEventListener('click', fbOpen);
  fbCloseBtn.addEventListener('click', fbClose);
  fbBg.querySelector('.fb-done-close').addEventListener('click', fbClose);
  fbBg.querySelector('.fb-again').addEventListener('click', () => { fbReset(); fbMsg.focus(); });
  fbBg.addEventListener('click', e => { if (e.target === fbBg) fbClose(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && fbBg.classList.contains('open')) fbClose(); });

  fbForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (fbBusy) return;
    const message = fbMsg.value.trim();
    if (!message) {
      fbErr.textContent = '내용을 입력해 주세요.';
      fbErr.hidden = false;
      fbMsg.focus();
      return;
    }
    fbBusy = true;
    fbErr.hidden = true;
    fbSubmit.disabled = true;
    fbSubmit.textContent = '보내는 중…';
    try {
      const payload = {
        site: '대학청년사역부',
        category: fbForm.category.value,
        message,
        name: fbForm.name.value.trim(),
        contact: fbForm.contact.value.trim(),
        website: fbForm.website.value,
        pageTitle: document.title,
        pageUrl: location.href
      };
      const res = await fetch(FB_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error((data && data.error) || '전송 실패');
      fbForm.hidden = true;
      fbDesc.hidden = true;
      fbDone.hidden = false;
      fbBg.querySelector('.fb-done-close').focus();
    } catch (err) {
      fbErr.textContent = (err && err.message && err.message !== 'Failed to fetch') ? err.message : '전송하지 못했어요. 잠시 후 다시 시도해 주세요.';
      fbErr.hidden = false;
      fbSubmit.disabled = false;
      fbSubmit.textContent = '의견 보내기';
    } finally {
      fbBusy = false;
    }
  });

  return {MENU, esc, link, row, J, F};
})();
