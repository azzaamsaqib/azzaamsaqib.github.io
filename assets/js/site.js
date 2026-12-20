// Copy email, tabs, full-screen images and the 3D viewers. No dependencies.
(function () {
  var live = document.getElementById('live');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function say(msg) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); } }

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var label = btn.textContent;
      function done() {
        btn.textContent = 'Copied';
        say('Email address copied');
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
      function fallback() {
        var t = document.createElement('textarea');
        t.value = value; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) { window.location.href = 'mailto:' + value; }
        document.body.removeChild(t);
      }
      if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(value).then(done, fallback); } else { fallback(); }
    });
  });

  // Tabs. Without JS every panel shows in order.
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var bar = tablist.closest('.tabbar');
    var dflt = Math.max(0, panels.map(function (p) { return p.id; }).indexOf('projects'));
    var current = -1;
    tablist.hidden = false;
    document.querySelector('main').classList.add('tabbed');
    function select(i, focus, push, keepScroll) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (i !== current) {
        panels[i].classList.remove('enter'); void panels[i].offsetWidth; panels[i].classList.add('enter');
        if (current !== -1 && !keepScroll && bar) {
          var top = bar.getBoundingClientRect().top + window.pageYOffset;
          if (window.pageYOffset > top) window.scrollTo(0, top);
        }
        current = i;
        wake3d();
      }
      if (focus) tabs[i].focus();
      if (push) { try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) {} }
    }
    function fromHash() {
      var h = decodeURIComponent((location.hash || '').slice(1));
      var el = h && document.getElementById(h);
      if (!el) { select(dflt, false, false, true); return; }
      for (var i = 0; i < panels.length; i++) {
        if (panels[i] === el || panels[i].contains(el)) {
          select(i, false, false, true);
          if (panels[i] !== el) setTimeout(function () { el.scrollIntoView(); }, 0);
          return;
        }
      }
      select(dflt, false, false, true);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = null;
        if (k === 'ArrowRight') j = (i + 1) % n;
        else if (k === 'ArrowLeft') j = (i - 1 + n) % n;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); select(j, true, true); }
      });
    });
    // In-page links to anything inside a hidden panel open that panel first
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var el = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (!el) return;
      for (var i = 0; i < panels.length; i++) {
        if (panels[i].contains(el) && panels[i].hidden) { e.preventDefault(); select(i, false, false, true); el.scrollIntoView(); try { history.replaceState(null, '', a.getAttribute('href')); } catch (x) {} return; }
      }
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // Full-screen images
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.frame img, .cad img'));
  if (imgs.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.setAttribute('aria-label', 'Full-screen image');
    var X = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">';
    dlg.innerHTML = '<span class="lb-count"></span><div class="lb-stage"><img alt=""></div><p class="lb-cap"></p>' +
      '<button class="lb-close" type="button" aria-label="Close">' + X + '<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button>' +
      '<button class="lb-prev" type="button" aria-label="Previous image">' + X + '<path d="M10 3L5 8l5 5"/></svg></button>' +
      '<button class="lb-next" type="button" aria-label="Next image">' + X + '<path d="M6 3l5 5-5 5"/></svg></button>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector('.lb-stage img'), cap = dlg.querySelector('.lb-cap'), cnt = dlg.querySelector('.lb-count');
    var prev = dlg.querySelector('.lb-prev'), next = dlg.querySelector('.lb-next');
    var set = [], at = 0, opener = null;
    function full(img) {
      if (img.dataset && img.dataset.full) return img.dataset.full;
      var ss = (img.getAttribute('srcset') || '').split(',').map(function (s) { return s.trim().split(' ')[0]; }).filter(Boolean);
      return ss.length ? ss[ss.length - 1] : img.currentSrc || img.src;
    }
    function caption(img) {
      if (img.dataset && img.dataset.cap) return img.dataset.cap;
      var f = img.closest('figure');
      if (f && f.querySelectorAll('img').length > 1) return img.getAttribute('alt') || '';
      var c = f && f.querySelector(':scope > figcaption');
      if (!c) return img.getAttribute('alt') || '';
      var t = c.querySelector('strong'), d = c.querySelector('span');
      return t ? t.textContent.trim() + (d ? '. ' + d.textContent.trim() : '') : c.textContent.trim();
    }
    function show(k) {
      at = (k + set.length) % set.length;
      var it = set[at];
      big.src = full(it); big.alt = it.getAttribute('alt') || it.dataset.alt || '';
      cap.textContent = caption(it);
      var many = set.length > 1;
      prev.hidden = next.hidden = !many;
      cnt.textContent = many ? (at + 1) + ' / ' + set.length : '';
    }
    function open(img) {
      var group = img.closest('[data-lb-group]') || img.closest('.panel') || img.closest('section') || document.body;
      set = Array.prototype.slice.call(group.querySelectorAll('.frame img, .cad img, [data-lb-extra]'));
      opener = img;
      show(set.indexOf(img));
      dlg.showModal();
    }
    imgs.forEach(function (img) {
      if (img.closest('.viewer')) return;
      img.classList.add('zoomable');
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'View full screen: ' + (img.getAttribute('alt') || 'image'));
      img.addEventListener('click', function () { open(img); });
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); } });
    });
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1); }
    });
    dlg.addEventListener('close', function () { big.removeAttribute('src'); if (opener) opener.focus(); });
  }

  // 3D viewers load on their own when they scroll into view. No click needed.
  var viewers = Array.prototype.slice.call(document.querySelectorAll('.viewer[data-model]'));
  var lib = null;
  function loadLib(v) {
    if (lib) return lib;
    window.ModelViewerElement = window.ModelViewerElement || {};
    window.ModelViewerElement.meshoptDecoderLocation = v.getAttribute('data-meshopt');
    lib = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.type = 'module'; s.src = v.getAttribute('data-lib');
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return lib;
  }
  function mount(v) {
    if (v.dataset.mounted) return;
    v.dataset.mounted = '1';
    loadLib(v).then(function () {
      var mv = document.createElement('model-viewer');
      mv.setAttribute('src', v.getAttribute('data-model'));
      mv.setAttribute('alt', v.getAttribute('data-alt') || '3D model');
      mv.setAttribute('camera-controls', '');
      mv.setAttribute('disable-zoom', '');
      mv.setAttribute('touch-action', 'pan-y');
      mv.setAttribute('interaction-prompt', 'none');
      mv.setAttribute('camera-orbit', v.getAttribute('data-orbit') || '128deg 62deg 105%');
      if (v.getAttribute('data-orientation')) mv.setAttribute('orientation', v.getAttribute('data-orientation'));
      mv.setAttribute('field-of-view', '26deg');
      mv.setAttribute('environment-image', 'neutral');
      mv.setAttribute('exposure', v.getAttribute('data-exposure') || '0.8');
      mv.setAttribute('shadow-intensity', '0.6');
      mv.setAttribute('shadow-softness', '0.9');
      if (!reduce) { mv.setAttribute('auto-rotate', ''); mv.setAttribute('auto-rotate-delay', '0'); mv.setAttribute('rotation-per-second', '14deg'); }
      mv.addEventListener('load', function () { mv.classList.add('ready'); v.classList.add('live'); });
      v.appendChild(mv);
    }, function () { v.dataset.mounted = ''; });
  }
  function wake3d() {
    if (!viewers || !viewers.length) return;
    if (!('IntersectionObserver' in window)) { viewers.forEach(mount); return; }
    viewers.forEach(function (v) {
      if (v.dataset.watch) return;
      v.dataset.watch = '1';
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { mount(v); io.disconnect(); } });
      }, { rootMargin: '300px' });
      io.observe(v);
    });
  }
  wake3d();
})();
