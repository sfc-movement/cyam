/* 홈 전용: 대표 배너, 바로가기, 사역 지도, 소식판 */
{
const {MENU,esc,link,J,F}=window.SITE;
// 대표 배너
const SLIDES=[
  {t:'2026 환경영역컨퍼런스 "앎과 삶"',p:'2026년 12월 5일(토) 세종시 새활용센터에서 창조 세계를 알아가고 살아가는 자리를 엽니다.',href:F+'environment/2026-12-05-conference/',img:'assets/img/env-conference-2026-cover.jpg',go:'모임 안내 보기'},
  {t:'2026 가을 대학사역포럼',p:'‘매력적인 공동체 만들기’를 주제로 열린 포럼의 발제와 현장 이야기를 정리했습니다.',href:'forum-2026-fall.html',img:'assets/img/forum/2026-fall/cover.jpg',go:'스케치 보기'},
  {t:'영역운동이란?',p:'교회와 학원을 넘어 삶의 모든 영역에서 하나님의 통치를 회복하는 운동의 기초와 현 주소를 다룬 강의안입니다.',href:F+'about/intro-lecture/',img:'assets/img/field-logo.png',go:'강의안 읽기'},
  {t:'우리 학교 SFC 찾기',p:'지역 U별 캠퍼스 모임의 인스타 계정을 찾고 가입 신청을 남길 수 있어요.',href:'https://campus.sfc.or.kr/',img:'assets/img/campus-map.jpg',map:1,go:'캠퍼스 찾기'},
  {t:'섬기는 사람들',p:'대학청년사역부 간사를 소개하고 후원 방법을 안내합니다.',href:'people.html',img:'assets/img/people/choi-hanrim.jpg',photo:1,go:'간사 소개 보기'}
];
const SHAPE='<svg viewBox="0 0 100 100"><path fill="currentColor" d="M50 0H100V50L70 100H50A50 50 0 0 1 50 0Z" opacity=".9"/><path fill="#27509b" d="M30 30H72V58L58 72H30Z" opacity=".85"/></svg>';
const slides=document.getElementById('slides'), dots=document.getElementById('dots');
slides.innerHTML=SLIDES.map((s,i)=>`<article class="slide" aria-label="${i+1} / ${SLIDES.length}"><span class="shape${s.photo?' photo':''}${s.map?' map':''}${s.img&&!s.photo&&s.img.includes('cover')?' doc':''}" aria-hidden="true">${s.img?`<img src="${esc(s.img)}" alt="">`:SHAPE}</span><h2>${esc(s.t)}</h2><p>${esc(s.p)}</p><a class="go piece" href="${esc(s.href)}">${esc(s.go)}</a></article>`).join('');
dots.innerHTML=SLIDES.map(()=>'<i></i>').join('');
let cur=-1;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches, DUR=6500;
const slider=slides.closest('.slider');
const go=n=>{n=(n+SLIDES.length)%SLIDES.length;slides.scrollTo({left:slides.children[n].offsetLeft-slides.offsetLeft,behavior:'smooth'})};
// 자동 넘김: 진행 막대가 다 차면 다음 배너. 마우스를 올리면 멈추고, 손가락·마우스로 만지면 자동 넘김 종료
let autoOn=!RM, hold=false, t;
const arm=()=>{clearTimeout(t);const d=dots.children[cur];if(!d)return;
  [...dots.children].forEach(x=>x.classList.remove('run'));
  if(autoOn&&!hold){void d.offsetWidth;d.classList.add('run');t=setTimeout(()=>go(cur+1),DUR)}
  dots.classList.toggle('still',!autoOn)};
const mark=()=>{const w=slides.clientWidth+14,n=Math.round(slides.scrollLeft/w);if(n===cur)return;cur=n;
  [...dots.children].forEach((d,i)=>d.classList.toggle('on',i===cur));
  [...slides.children].forEach((s,i)=>s.classList.toggle('on',i===cur));arm()};
slides.addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});mark();
document.getElementById('prev').onclick=()=>go(cur-1);document.getElementById('next').onclick=()=>go(cur+1);
slides.tabIndex=0;slides.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(cur+1);if(e.key==='ArrowLeft')go(cur-1)});
slider.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hold=true;arm()}});
slider.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hold=false;arm()}});
slides.addEventListener('pointerdown',()=>{autoOn=false;arm()});
document.addEventListener('visibilitychange',()=>{hold=document.hidden;arm()});

// 첫 화면 등장: 제목 단어가 아래에서 올라오고, 세 조각이 차례로 끼워짐
const hero=document.querySelector('.hero');
if(hero&&!RM){
  const h1=hero.querySelector('h1');
  if(h1.querySelector('img')) h1.innerHTML=`<span class="w"><span style="--i:0">${h1.innerHTML}</span></span>`;
  else h1.innerHTML=h1.textContent.trim().split(/\s+/).map((w,i)=>`<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
  hero.querySelectorAll('.three span').forEach((s,i)=>s.style.setProperty('--i',i));
  hero.classList.add('enter');
}

// 바로가기
const QUICK=[
  {t:'캠퍼스 찾기',s:'우리 학교 SFC',href:'https://campus.sfc.or.kr/'},
  {t:'대학생대회',s:'대회 안내',href:'https://hanrimrnf-star.github.io/sfc-winter/'},
  {t:'영역협의체',s:'영역운동 홈페이지',href:F},
  {t:'섬기는 사람들',s:'간사 소개·후원',href:'people.html'},
  {t:'대학사역포럼',s:'2026 가을 스케치',href:'forum.html'}
];
document.getElementById('quick').innerHTML=QUICK.map(q=>`<li>${q.href?`<a href="${esc(q.href)}">`:`<a href="#" class="soon" data-soon="${esc(q.t)}">`}<b>${esc(q.t)}</b><small>${esc(q.s)}</small></a></li>`).join('');


// 소식판 (예시 배치)
const NEWS={
  '소식':[
    {c:'영역사역',t:'2026 환경영역컨퍼런스 "앎과 삶"',d:'2026.12.05',href:F+'environment/2026-12-05-conference/'},
    ...(window.POSTS||[]),
    {c:'영역사역',t:'환경영역 11월 책모임 스케치',d:'2026.11',href:F+'environment/'},
    {c:'영역사역',t:'2026 선교영역×통일영역 연합 컨퍼런스',d:'2026.11',href:F},
    {c:'대학사역',t:'대학생대회 현황 안내',d:'2026',href:'https://hanrimrnf-star.github.io/sfc-winter/'}
  ],
  '자료':[
    ...(window.RES||[]),
    {c:'영역운동자료',t:'영역운동이란? — 기초 강의안',d:'2026.11',href:F+'about/intro-lecture/'},
    {c:'영역운동자료',t:'영역운동 선언문',d:'2026.11',href:F+'about/declaration/'}
  ]
};
const tabs=document.getElementById('tabs'), list=document.getElementById('list');
const show=k=>{[...tabs.children].forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));
  list.innerHTML=NEWS[k].map(n=>`<li><a href="${n.href?esc(n.href):'#'}"${n.href?'':` data-soon="${esc(n.t)}"`}><span class="c">${esc(n.c)}</span><span class="t">${esc(n.t)}</span><time>${esc(n.d)}</time></a></li>`).join('')};
tabs.innerHTML=Object.keys(NEWS).map(k=>`<button role="tab" data-k="${k}">${k}</button>`).join('');
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.k)});show('소식');

}
