// Движение живой версии: GSAP 3.15.1, ScrollTrigger, SplitText
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('live') || !window.gsap || !window.ScrollTrigger || !window.SplitText) { root.classList.remove('live'); return; }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power3.out', duration: 1.1 });
  var all = function (s) { return gsap.utils.toArray(s); }, one = function (s) { return document.querySelector(s); };
  var hero = one('.hero'), stands = all('.stand');
  var SLOW = 4.2;  // секунд на раскрытие коробки с подписью; больше - медленнее

  // Коробка держится на экране, только если помещается вместе с подписью. Высота экрана - самая малая (svh),
  // иначе на телефоне ответ менялся бы вместе с панелью браузера
  var ruler = document.createElement('div');
  ruler.style.cssText = 'position:absolute;top:0;width:0;height:100svh;visibility:hidden';
  function pins() {
    var top = one('.top').offsetHeight, high = ruler.offsetHeight || innerHeight;
    root.style.setProperty('--top', top + 'px');
    stands.forEach(function (s) { s.classList.remove('pin'); });
    var fits = stands.map(function (s) { return s.firstElementChild.offsetHeight + 16 <= high - top; });
    stands.forEach(function (s, i) { s.classList.toggle('pin', fits[i]); });
  }

  // vt: пришли перелётом, видимое на экране уже показано и второй раз не появляется
  function fresh(list) {
    if (!root.classList.contains('vt')) return list;
    return list.filter(function (el) { var r = el.getBoundingClientRect(); return r.top >= innerHeight || r.bottom <= 0; });
  }
  function rise(list, from) {
    list = fresh(list);
    if (!list.length) return;
    gsap.set(list, Object.assign({ opacity: 0, y: 36 }, from));
    ScrollTrigger.batch(list, { start: 'top 90%', once: true, onEnter: function (b) {
      gsap.to(b, { opacity: 1, y: 0, stagger: .09, overwrite: true, clearProps: 'opacity,transform' });
    } });
  }

  // Режем на строки в момент показа: до него экран могли повернуть
  function heading(h) {
    var split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'line' });
    gsap.set(h, { clearProps: 'opacity' });
    gsap.from(split.lines, { yPercent: 115, duration: 1.2, stagger: .12, onComplete: function () { split.revert(); } });
  }
  function headings(list) {
    fresh(list).forEach(function (h) {
      gsap.set(h, { opacity: 0 });
      ScrollTrigger.create({ trigger: h, start: 'top 90%', once: true, onEnter: function () { heading(h); } });
    });
  }

  function opening() {
    var lit = hero.querySelector('.lit'), mouse = matchMedia('(hover: hover)').matches;
    var tl = gsap.timeline();
    if (!root.classList.contains('vt')) {
      var h = hero.querySelector('h1');
      gsap.set(h, { opacity: 0 });
      tl.from('.hero .view', { opacity: 0, duration: 1.4, ease: 'power1.inOut' })
        .add(function () { heading(h); }, .5)
        .from('.hero .words > :not(h1)', { opacity: 0, y: 28, stagger: .14, clearProps: 'opacity,transform' }, .9);
    }
    if (mouse) {
      tl.fromTo(lit, { '--x': '18%', '--y': '12%' }, { '--x': '50%', '--y': '45%', duration: 3, ease: 'power2.inOut' }, 0);
      hero.addEventListener('pointermove', function () { gsap.killTweensOf(lit); }, { once: true });
    } else {
      hero.classList.add('dawn');
      tl.fromTo(lit, { '--rad': '0px' }, { '--rad': Math.ceil(lit.offsetHeight * 3.4) + 'px', duration: 3.2, ease: 'power2.in',
        onComplete: function () { hero.classList.remove('dawn'); lit.style.removeProperty('--rad'); } }, .3);
    }
    gsap.to('.hero .view img', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top+=80', end: 'bottom top', scrub: true } });
  }

  function cards() {
    var list = fresh(all('.card'));
    if (!list.length) return;
    list.forEach(function (c) {
      gsap.set(c.querySelector('.pic'), { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(c.querySelector('.pic img'), { scale: 1.18, transition: 'none' });
      gsap.set(c.querySelectorAll('h2, h3, p'), { opacity: 0, y: 14 });
    });
    ScrollTrigger.batch(list, { start: 'top 88%', once: true, onEnter: function (b) {
      b.forEach(function (c, i) {
        gsap.timeline({ delay: i * .12 })
          .to(c.querySelector('.pic'), { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power3.inOut', clearProps: 'clipPath' })
          .to(c.querySelector('.pic img'), { scale: 1, duration: 1.6, clearProps: 'transform,transition' }, .15)
          .to(c.querySelectorAll('h2, h3, p'), { opacity: 1, y: 0, duration: .8, stagger: .08, clearProps: 'opacity,transform' }, .6);
      });
    } });
  }

  function boxes() {
    stands.forEach(function (s) {
      var hold = s.firstElementChild, l = s.querySelector('.leaf-l'), r = s.querySelector('.leaf-r');
      var held = function () { return s.classList.contains('pin'); };
      s.querySelectorAll('img').forEach(function (i) { i.loading = 'eager'; });
      var words = gsap.utils.toArray(s.querySelector('.text').children);
      gsap.set(words, { opacity: 0, y: 26 });
      var shade = { keyframes: { filter: ['brightness(1)', 'brightness(.6)', 'brightness(1)'] }, ease: 'none', duration: 1 };
      var tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } })
        .fromTo(l, { rotationY: 0 }, { rotationY: -180, duration: 1 }, 0)
        .fromTo(r, { rotationY: 0 }, { rotationY: 180, duration: 1 }, .12)
        .to(l.querySelectorAll('img'), shade, 0)
        .to(r.querySelectorAll('img'), shade, .12)
        .fromTo(hold, { '--glow': 0 }, { '--glow': 1, duration: .8 }, .3)
        .to(words, { opacity: 1, y: 0, duration: .3, stagger: .08 }, .85)
        .to({}, { duration: .2 });  // раскрытая коробка немного стоит на месте
      var way = ScrollTrigger.create({ trigger: s,
        start: function () { return held() ? 'top ' + one('.top').offsetHeight : 'top 75%'; },
        end: function () { return held() ? 'bottom bottom' : 'top 5%'; } });
      // Прокрутка задаёт, докуда открыть, но не быстрее SLOW секунд на всё: рывком пальца коробку не распахнуть
      gsap.ticker.add(function (time, ms) {
        if (!window.LIVE) return;
        var at = tl.progress(), left = way.progress - at;
        if (!left) return;
        var box = s.getBoundingClientRect(), most = ms / 1000 / (held() ? SLOW : SLOW / 2);  // не держится на экране - вдвое быстрее, иначе уедет закрытой

        if (box.bottom < 0 || box.top > innerHeight || Math.abs(left) < .0005) return tl.progress(way.progress);  // за экраном - сразу
        tl.progress(at + gsap.utils.clamp(-most, most, left * (1 - Math.exp(-ms / 250))));
      });
      // Клавишей Tab встали на кнопку - показываем раскрытую коробку сразу, иначе кнопка ещё не видна
      s.addEventListener('focusin', function (e) {
        if (!window.LIVE || !e.target.matches(':focus-visible') || tl.progress() > .99) return;
        if (scrollY < way.end) scrollTo({ top: way.end, behavior: 'instant' });
        tl.progress(1);
      });
    });
  }

  function item() {
    var shot = one('.reel, .shots > img');
    if (!shot || root.classList.contains('vt')) return;
    gsap.fromTo(shot, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' });
  }

  function start() {
    // Порядок как на странице, сверху вниз
    if (hero) opening();
    item();
    rise(all('.about > *'));
    headings(all('main :is(h1, h2)').filter(function (h) { return !h.closest('.hero, .card, .about, .hold, .rows'); }));
    cards();
    boxes();
    rise(all('.temple .text p, .player, .near figcaption, .place > :not(h2), .scene p, .rows section, .master .text > :not(h1), .master > :not(.text), .steps figure, .pair > *, .part > .need, .film .slot, .head p'));
    all('.zoom img').forEach(function (i) {
      gsap.fromTo(i, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom 40%', scrub: true } });
    });
    var scene = one('.scene iframe');
    if (scene) gsap.fromTo(scene, { clipPath: 'inset(8% 16% 8% 16%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: scene, start: 'top 95%', end: 'top 35%', scrub: true } });
    root.classList.add('go');
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }

  // Что-то сломалось - возвращаем обычную страницу целиком
  var stage = gsap.context(function () {});
  function fail(e) {
    console.error(e);
    ScrollTrigger.removeEventListener('refreshInit', pins);
    ScrollTrigger.getAll().forEach(function (t) { t.kill(); });
    stage.revert();
    root.classList.remove('live', 'go');
    all('.pin, .dawn').forEach(function (el) { el.classList.remove('pin', 'dawn'); });
  }

  // Заголовки режутся на строки по готовому шрифту; долго не едет - не ждём
  var fonts = Promise.race([document.fonts.ready, new Promise(function (go) { setTimeout(go, 1200); })]);
  Promise.all([window.shown, fonts]).then(function () {
    if (!root.classList.contains('live')) return;  // опоздали, страница уже показана обычной
    document.body.appendChild(ruler);
    pins();
    ScrollTrigger.addEventListener('refreshInit', pins);
    stage.add(start);
    window.LIVE = true;
  }).catch(fail);
})();
