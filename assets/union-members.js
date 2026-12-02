/* 전국 학원연합 학생신앙운동 위원 소개 — 위원을 추가할 때는 아래 UNION_MEMBERS 배열에
   { role: '위원장', name: '홍길동', campus: '○○대학교 · ○○U', photo: '', bio: '한 줄 인사' }
   형식으로 한 사람씩 넣으면 자동으로 카드가 생성된다. */
const UNION_MEMBERS = [];

{
const {esc} = window.SITE;
const box = document.getElementById('union-members');
if (box) {
  if (!UNION_MEMBERS.length) {
    box.innerHTML = `<div class="union-empty"><b>위원 소개를 준비하고 있습니다</b><p>전국 학원연합 학생신앙운동 위원 명단과 소개가 정리되는 대로 이곳에 올라옵니다.</p></div>`;
  } else {
    box.innerHTML = `<div class="ugrid">${UNION_MEMBERS.map(m => `
      <article class="ucard">
        <div class="uph">${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">` : `<span class="ini" aria-hidden="true">${esc((m.name || '?')[0])}</span>`}</div>
        <div class="ubody">
          ${m.role ? `<span class="bchip piece">${esc(m.role)}</span>` : ''}
          <h3>${esc(m.name)}</h3>
          ${m.campus ? `<p class="ucampus">${esc(m.campus)}</p>` : ''}
          ${m.bio ? `<p class="ubio">${esc(m.bio)}</p>` : ''}
        </div>
      </article>`).join('')}</div>`;
  }
}
}
