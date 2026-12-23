/* =====================================================
   메뉴 탭 NEW 표시
   콘텐츠를 업데이트하면 아래에서 해당 탭의 날짜만 바꾸면 됩니다.
   방문객이 그 탭을 열어보기 전까지 메뉴에 NEW가 표시됩니다. (방문객 브라우저별로 기억)
   - 표시하지 않을 탭은 '' 로 둡니다.
   - 같은 날 다시 업데이트했다면 '2026-12-23-2' 처럼 뒤에 번호를 붙입니다.
   ===================================================== */
(() => {
  const UPDATES = {
    professor:    '',
    research:     '',
    publications: '',
    projects:     '',
    members:      '2026-12-23',
    toons:        '2026-12-23-2',
    gallery:      '2026-12-23'
  };
  const SHOW_DAYS = 90;   // 업데이트 후 이 기간이 지나면 열어보지 않았어도 NEW를 내립니다
  const KEY = 'udlab_seen_updates';

  let memory = {};        // localStorage를 쓸 수 없는 브라우저용
  function readSeen() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return memory; }
  }
  function markSeen(tab) {
    if (!UPDATES[tab]) return;
    const seen = readSeen();
    if (seen[tab] !== UPDATES[tab]) {
      seen[tab] = UPDATES[tab];
      memory = seen;
      try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch (e) {}
    }
    render();
  }
  function isNew(tab) {
    const version = UPDATES[tab];
    if (!version || readSeen()[tab] === version) return false;
    return Date.now() - Date.parse(version.slice(0, 10)) < SHOW_DAYS * 86400000;
  }
  /* 'toons.html' → toons, 'index.html#members' / '#members' → members */
  function tabOf(link) {
    const href = link.getAttribute('href') || '';
    return href.split('#')[1] || href.replace(/\.html$/, '');
  }

  const links = Array.from(document.querySelectorAll('#navLinks .nav-link'));
  const hamburger = document.getElementById('hamburger');

  function render() {
    let any = false;
    links.forEach(link => {
      const show = isNew(tabOf(link));
      const badge = link.querySelector('.nav-new');
      any = any || show;
      if (show && !badge) {
        const el = document.createElement('span');
        el.className = 'nav-new notranslate';
        el.textContent = 'NEW';
        link.append(el);
      } else if (!show && badge) {
        badge.remove();
      }
    });
    if (hamburger) hamburger.classList.toggle('has-new', any);
  }

  /* 별도 페이지 탭(Projects, Toons, Gallery): 페이지를 열면 확인한 것으로 처리 */
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  markSeen(page);

  /* 첫 페이지 안의 탭(Members 등): 메뉴를 누르거나 그 부분을 1초 이상 보면 확인한 것으로 처리 */
  links.forEach(link => {
    if (link.getAttribute('href').startsWith('#')) {
      link.addEventListener('click', () => markSeen(tabOf(link)));
    }
  });
  if ('IntersectionObserver' in window) {
    const timers = {};
    const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      clearTimeout(timers[target.id]);
      if (isIntersecting) timers[target.id] = setTimeout(() => markSeen(target.id), 1000);
    }), { rootMargin: '-40% 0px -40% 0px' });
    document.querySelectorAll('section[id]').forEach(section => {
      if (UPDATES[section.id]) observer.observe(section);
    });
  }

  render();
  window.addEventListener('pageshow', render);   // 뒤로 가기로 돌아왔을 때
  window.addEventListener('storage', render);    // 다른 창에서 열어봤을 때
})();
