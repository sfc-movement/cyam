/* 섬기는 사람들 — 멤버를 추가할 때는 아래 PEOPLE 배열에 { … } 하나를 복사해 붙이고 내용만 바꾸면 된다.
   photo 는 assets/img/people/ 에 넣은 사진 파일 경로. 없으면 이름 첫 글자가 대신 보인다.
   빈 항목(예: cms 없음)은 지우면 화면에서도 빠진다. */
const PEOPLE = [
  {
    role: '대학청년사역부 총무',
    name: '최한림', title: '간사',
    photo: 'assets/img/people/choi-hanrim.jpg',
    edu: [
      '경상대학교 법학과 졸업',
      '고려신학대학원 목회학 석사(M.Div) 졸업',
      '고려신학대학원 신약학 석사(Th.M) 재학 중'
    ],
    career: [
      '전 경남진주지부 간사',
      '전 전북지부 책임간사',
      '현 대학청년사역부 총무간사'
    ],
    account: { bank: '농협', number: '302-0039-4850-21', holder: '최한림' },
    cms: 'https://www.ihappynanum.com/Nanum/B/5M089JXSUG',
    letter: { label: '사역서신 「부르심에 기쁨으로」', href: 'https://hanrimrnf-star.github.io/joy-letters/' },
    email: 'hanrimrnf@sfc.or.kr'
  }
];

{
const {esc} = window.SITE;
const box = document.getElementById('people');
const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
box.innerHTML = PEOPLE.map((p, i) => `
  <article class="person">
    <div class="ph">${p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)} ${esc(p.title)}" loading="lazy">` : `<span class="ini" aria-hidden="true">${esc(p.name[0])}</span>`}</div>
    <div class="pbody">
      <h2>${esc(p.name)} <small>${esc(p.title)}</small></h2>
      <p class="role">${esc(p.role)}</p>
      <div class="cv">
        ${p.edu?.length ? `<div><h3>학력</h3><ul>${li(p.edu)}</ul></div>` : ''}
        ${p.career?.length ? `<div><h3>사역</h3><ul>${li(p.career)}</ul></div>` : ''}
      </div>
      <div class="support">
        ${p.account ? `<div class="acc"><span class="lb">후원계좌</span><b id="acc${i}">${esc(p.account.bank)} ${esc(p.account.number)}</b><span class="hd">예금주 ${esc(p.account.holder)}</span>
          <button class="copy" data-copy="${esc(p.account.number)}" aria-label="계좌번호 복사">복사</button></div>` : ''}
        ${p.email ? `<div class="acc"><span class="lb">이메일</span><a href="mailto:${esc(p.email)}"><b>${esc(p.email)}</b></a>
          <button class="copy" data-copy="${esc(p.email)}" aria-label="이메일 주소 복사">복사</button></div>` : ''}
        <div class="btns">
          ${p.cms ? `<a class="go piece" href="${esc(p.cms)}"><span class="ext">정기후원(CMS) 신청</span></a>` : ''}
          ${p.letter ? `<a class="go2 piece" href="${esc(p.letter.href)}"><span class="ext">${esc(p.letter.label)}</span></a>` : ''}
        </div>
      </div>
    </div>
  </article>`).join('');

const toast = document.getElementById('toast'); let tt;
const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200); };
box.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); say('복사했어요 — ' + b.dataset.copy); }
  catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling?.previousElementSibling || b.parentNode); const s = getSelection(); s.removeAllRanges(); s.addRange(r); say('선택해 두었어요. 길게 눌러 복사해 주세요'); }
});
}
