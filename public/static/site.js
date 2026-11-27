/* EUNYEON — site interactions (no framework) */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scroll state + mega menu ---------- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 10); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var gnb = header.querySelector('[data-gnb]');
    var closeTimer;
    var open = function () { clearTimeout(closeTimer); header.classList.add('is-open'); };
    var close = function () { closeTimer = setTimeout(function () { header.classList.remove('is-open'); }, 120); };
    if (gnb) {
      gnb.addEventListener('mouseenter', open);
      gnb.addEventListener('focusin', open);
      header.addEventListener('mouseleave', close);
      header.querySelector('.mega-panel').addEventListener('mouseenter', open);
      gnb.addEventListener('focusout', function (e) { if (!gnb.contains(e.relatedTarget)) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') header.classList.remove('is-open'); });
    }
  }

  /* ---------- Mobile drawer ---------- */
  var drawer = document.querySelector('[data-drawer]');
  var openBtn = document.querySelector('[data-menu-open]');
  if (drawer && openBtn) {
    var showDrawer = function () {
      drawer.hidden = false;
      document.body.classList.add('no-scroll');
      openBtn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () { drawer.classList.add('is-visible'); });
      var first = drawer.querySelector('[data-menu-close].icon-btn');
      if (first) first.focus();
    };
    var hideDrawer = function () {
      drawer.classList.remove('is-visible');
      document.body.classList.remove('no-scroll');
      openBtn.setAttribute('aria-expanded', 'false');
      setTimeout(function () { drawer.hidden = true; }, reduceMotion ? 0 : 350);
      openBtn.focus();
    };
    openBtn.addEventListener('click', showDrawer);
    drawer.querySelectorAll('[data-menu-close]').forEach(function (el) { el.addEventListener('click', hideDrawer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) hideDrawer(); });
  }

  /* ---------- Hero carousel ---------- */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var track = hero.querySelector('[data-hero-track]');
    var slides = Array.prototype.slice.call(track.children);
    var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
    var DELAY = 6000;
    var index = 0, timer = null, paused = false;
    hero.style.setProperty('--hero-delay', DELAY + 'ms');

    var go = function (i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = 'translateX(' + (-100 * index) + '%)';
      slides.forEach(function (s, n) {
        var active = n === index;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        s.querySelectorAll('a').forEach(function (a) { active ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1'); });
        if (active) { var img = s.querySelector('img[loading="lazy"]'); if (img) img.loading = 'eager'; }
      });
      dots.forEach(function (d, n) {
        d.classList.remove('is-active');
        if (n === index) { void d.offsetWidth; d.classList.add('is-active'); }
        d.setAttribute('aria-current', n === index ? 'true' : 'false');
      });
      restart();
    };
    var restart = function () {
      clearTimeout(timer);
      if (!paused && !reduceMotion) timer = setTimeout(function () { go(index + 1); }, DELAY);
    };
    var setPaused = function (p) { paused = p; hero.classList.toggle('is-paused', p); restart(); };

    hero.querySelector('[data-hero-prev]').addEventListener('click', function () { go(index - 1); });
    hero.querySelector('[data-hero-next]').addEventListener('click', function () { go(index + 1); });
    dots.forEach(function (d, n) { d.addEventListener('click', function () { go(n); }); });
    hero.addEventListener('mouseenter', function () { setPaused(true); });
    hero.addEventListener('mouseleave', function () { setPaused(false); });
    hero.addEventListener('focusin', function () { setPaused(true); });
    hero.addEventListener('focusout', function (e) { if (!hero.contains(e.relatedTarget)) setPaused(false); });
    document.addEventListener('visibilitychange', function () { document.hidden ? clearTimeout(timer) : restart(); });

    // swipe
    var startX = 0, startY = 0, dragging = false;
    hero.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; dragging = true; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (!dragging) return; dragging = false;
      var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
    });
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') go(index - 1);
      if (e.key === 'ArrowRight') go(index + 1);
    });

    go(0);
  }

  /* ---------- Gallery filter ---------- */
  var gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    var filters = gallery.querySelectorAll('[data-filter]');
    var items = gallery.querySelectorAll('.g-item');
    var countEl = gallery.querySelector('[data-g-count]');
    var emptyEl = gallery.querySelector('[data-g-empty]');
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter'), shown = 0;
        filters.forEach(function (b) { var on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        items.forEach(function (it) {
          var show = f === 'all' || it.getAttribute('data-category') === f;
          it.hidden = !show; if (show) shown++;
        });
        if (countEl) countEl.textContent = shown;
        if (emptyEl) emptyEl.hidden = shown > 0;
      });
    });
  }

  /* ---------- Lightbox ---------- */
  document.querySelectorAll('[data-lightbox]').forEach(function (lb) {
    var scope = lb.parentElement;
    var data = JSON.parse(lb.querySelector('[data-lb-items]').textContent);
    var img = lb.querySelector('[data-lb-img]');
    var titleEl = lb.querySelector('[data-lb-title]');
    var catEl = lb.querySelector('[data-lb-cat]');
    var countEl = lb.querySelector('[data-lb-count]');
    var current = 0, lastFocus = null;

    var visibleIndexes = function () {
      var out = [];
      scope.querySelectorAll('[data-lightbox-index]').forEach(function (b) {
        if (!b.closest('.g-item').hidden) out.push(Number(b.getAttribute('data-lightbox-index')));
      });
      return out;
    };
    var render = function () {
      var it = data[current], list = visibleIndexes();
      img.src = it.src; img.alt = it.title;
      titleEl.textContent = it.title; catEl.textContent = it.category;
      countEl.textContent = (list.indexOf(current) + 1) + ' / ' + list.length;
    };
    var step = function (d) {
      var list = visibleIndexes(), pos = list.indexOf(current);
      current = list[(pos + d + list.length) % list.length]; render();
    };
    var show = function (i) {
      lastFocus = document.activeElement; current = i; render();
      lb.hidden = false; document.body.classList.add('no-scroll');
      requestAnimationFrame(function () { lb.classList.add('is-visible'); });
      lb.querySelector('[data-lb-close]').focus();
    };
    var hide = function () {
      lb.classList.remove('is-visible'); document.body.classList.remove('no-scroll');
      setTimeout(function () { lb.hidden = true; }, reduceMotion ? 0 : 250);
      if (lastFocus) lastFocus.focus();
    };

    scope.querySelectorAll('[data-lightbox-index]').forEach(function (b) {
      b.addEventListener('click', function () { show(Number(b.getAttribute('data-lightbox-index'))); });
    });
    lb.querySelector('[data-lb-close]').addEventListener('click', hide);
    lb.querySelector('[data-lb-prev]').addEventListener('click', function () { step(-1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) hide(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
    var sx = 0;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
  });

  /* ---------- Contact form (POST /contact — 기존 API 그대로 사용) ---------- */
  var form = document.querySelector('[data-contact-form]');
  if (form) {
    var msg = form.querySelector('[data-form-msg]');
    var btn = form.querySelector('[data-submit]');
    var btnHTML = btn.innerHTML;
    var F = form.elements;
    var setMsg = function (text, type) { msg.textContent = text; msg.className = 'form-msg' + (type ? ' is-' + type : ''); };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.querySelectorAll('.field').forEach(function (f) { f.classList.remove('has-error'); });
      var name = F.name.value.trim(), phone = F.phone.value.trim();
      if (!name || !phone) {
        if (!name) F.name.closest('.field').classList.add('has-error');
        if (!phone) F.phone.closest('.field').classList.add('has-error');
        setMsg('성함(회사명)과 연락처를 입력해 주세요.', 'error');
        (!name ? F.name : F.phone).focus();
        return;
      }
      if (!F.agree.checked) { setMsg('개인정보 수집·이용에 동의해 주세요.', 'error'); F.agree.focus(); return; }

      btn.disabled = true; btn.textContent = '접수 중입니다...'; setMsg('');
      fetch('/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, phone: phone, service: F.service.value, message: F.message.value.trim() })
      })
        .then(function (res) { if (!res.ok) throw new Error('submit failed'); })
        .then(function () {
          form.reset();
          setMsg('문의가 정상적으로 접수되었습니다. 담당자가 확인 후 연락드리겠습니다.', 'success');
        })
        .catch(function () {
          setMsg('접수 중 오류가 발생했습니다. 잠시 후 다시 시도하시거나 대표전화로 연락 주십시오.', 'error');
        })
        .finally(function () { btn.disabled = false; btn.innerHTML = btnHTML; });
    });
  }
})();
