/* 전국학생신앙운동 학원연합 위원 소개 — 위원을 추가할 때는 아래 UNION_MEMBERS 배열에
   { role: '38대 학원연합 위원장', name: '홍길동', title: '위원장', region: '○○U', campus: '○○대SFC', email: '', photo: '' }
   형식으로 한 사람씩 넣으면 '섬기는 사람들'과 같은 양식의 카드가 생성된다.
   photo 가 비어 있으면 사진 칸을 빈칸으로 둔다. */
const UNION_MEMBERS = [
  {
    role: '38대 학원연합 위원장',
    name: '이희재', title: '위원장',
    region: '대구경북U',
    campus: '영남대SFC',
    email: 'hejal108091@gmail.com',
    photo: 'assets/img/people/union-lee-heejae.jpg'
  },
  {
    role: '38대 학원연합 총무',
    name: '성주헌', title: '총무',
    region: '경동U',
    campus: '한동대SFC',
    email: 'jhsung9403@gmail.com',
    photo: 'assets/img/people/union-sung-juheon.jpg'
  },
  {
    role: '38대 학원연합 서기',
    name: '유은서', title: '서기',
    region: '충청U',
    campus: '안서SFC',
    email: 'eunseoyu782@gmail.com',
    photo: 'assets/img/people/union-yoo-eunseo.jpg'
  }
];

{
const {esc} = window.SITE;
const box = document.getElementById('union-members');
if (box) {
  if (!UNION_MEMBERS.length) {
    box.innerHTML = `<div class="union-empty"><b>위원 소개를 준비하고 있습니다</b><p>전국학생신앙운동 학원연합 위원 명단과 소개가 정리되는 대로 이곳에 올라옵니다.</p></div>`;
  } else {
    box.innerHTML = `<div class="people union-people">${UNION_MEMBERS.map(m => `
      <article class="person">
        <div class="ph${m.photo ? '' : ' ph-empty'}"${m.photo ? '' : ' aria-hidden="true"'}>${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name)} ${esc(m.title)}" loading="lazy">` : ''}</div>
        <div class="pbody">
          <h2>${esc(m.name)} <small>${esc(m.title)}</small></h2>
          ${m.role ? `<p class="role">${esc(m.role)}</p>` : ''}
          ${(m.region || m.campus) ? `<div class="cv">
            ${m.region ? `<div><h3>지역</h3><ul><li>${esc(m.region)}</li></ul></div>` : ''}
            ${m.campus ? `<div><h3>소속 학원</h3><ul><li>${esc(m.campus)}</li></ul></div>` : ''}
          </div>` : ''}
          ${m.email ? `<div class="support">
            <div class="acc"><span class="lb">이메일</span><a href="mailto:${esc(m.email)}"><b>${esc(m.email)}</b></a>
              <button type="button" class="copy" data-copy="${esc(m.email)}" aria-label="${esc(m.name)} 이메일 주소 복사">복사</button></div>
          </div>` : ''}
        </div>
      </article>`).join('')}</div>`;

    const toast = document.getElementById('toast'); let tt;
    const say = m => { toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200); };
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-copy]'); if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); say('복사했어요 — ' + b.dataset.copy); }
      catch { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling || b.parentNode); const s = getSelection(); s.removeAllRanges(); s.addRange(r); say('선택해 두었어요. 길게 눌러 복사해 주세요'); }
    });
  }
}
}
