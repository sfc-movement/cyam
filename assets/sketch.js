/* 스케치 공통(대회·포럼·모임): 따라오는 탭 표시와 가운데가 커지는 사진 넘김 */
/* 따라오는 탭에 지금 읽는 칸 표시 */
(() => {
  const tabs = [...document.querySelectorAll('.cf-tabs a')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting) return;
    tabs.forEach(a => a.getAttribute('href') === '#' + en.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }),
    { rootMargin: '-35% 0px -60% 0px' });
  tabs.forEach(a => { const s = document.querySelector(a.getAttribute('href')); s && io.observe(s); });
})();


/* 현장 사진 넘김 — 가운데 사진이 크게 */
(() => {
  const tr = document.getElementById('cftrack'); if (!tr) return;
  const ss = [...tr.children], cnt = document.getElementById('cfcount'); let i = 1;
  const go = n => { i = (n + ss.length) % ss.length; ss.forEach((s, k) => s.classList.toggle('on', k === i));
    const s = ss[i]; tr.style.transform = `translateX(${tr.parentNode.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2)}px)`;
    cnt.textContent = `${i + 1} / ${ss.length}`; };
  document.getElementById('cfprev').onclick = () => go(i - 1); document.getElementById('cfnext').onclick = () => go(i + 1);
  ss.forEach((s, k) => s.onclick = () => go(k)); addEventListener('resize', () => go(i)); go(1);
})();
