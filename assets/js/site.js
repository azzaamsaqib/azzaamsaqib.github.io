// Copy email, project filter, and the click-to-load 3D model. No dependencies.
(function () {
  var live = document.getElementById('live');
  function say(msg) { if (live) { live.textContent = ''; setTimeout(function () { live.textContent = msg; }, 30); } }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var label = btn.textContent;
      function done() {
        btn.textContent = 'Copied';
        say('Email address copied');
        setTimeout(function () { btn.textContent = label; }, 1800);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(value).then(done, fallback);
      } else { fallback(); }
      function fallback() {
        var t = document.createElement('textarea');
        t.value = value; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); done(); } catch (e) { window.location.href = 'mailto:' + value; }
        document.body.removeChild(t);
      }
    });
  });


  // Tabs on the home page. Without JS every panel shows in order.
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    tablist.hidden = false;
    document.querySelector('main').classList.add('tabbed');
    function select(i, focus, push) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (push) { try { history.replaceState(null, '', '#' + panels[i].id); } catch (e) {} }
    }
    function fromHash() {
      var dflt = Math.max(0, panels.map(function (p) { return p.id; }).indexOf('projects'));
      var h = (location.hash || '').slice(1); if (!h) { select(dflt); return; }
      var el = document.getElementById(h); if (!el) { select(dflt); return; }
      for (var i = 0; i < panels.length; i++) {
        if (panels[i] === el || panels[i].contains(el)) {
          select(i);
          if (panels[i] !== el) setTimeout(function () { el.scrollIntoView(); }, 0);
          else window.scrollTo(0, 0);
          return;
        }
      }
      select(dflt);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false, true); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length;
        if (k === 'ArrowRight') { e.preventDefault(); select((i + 1) % n, true, true); }
        else if (k === 'ArrowLeft') { e.preventDefault(); select((i - 1 + n) % n, true, true); }
        else if (k === 'Home') { e.preventDefault(); select(0, true, true); }
        else if (k === 'End') { e.preventDefault(); select(n - 1, true, true); }
      });
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  var filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var f = b.getAttribute('data-filter'); var shown = 0;
      filters.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      document.querySelectorAll('.work-list li').forEach(function (li) {
        var match = f === 'all' || (li.getAttribute('data-tags') || '').split(' ').indexOf(f) > -1;
        li.hidden = !match; if (match) shown++;
      });
      say(shown + (shown === 1 ? ' project' : ' projects') + ' shown');
    });
  }

  document.querySelectorAll('[data-load-model]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('.viewer');
      var src = btn.getAttribute('data-load-model');
      btn.disabled = true; btn.textContent = 'Loading model...';
      window.ModelViewerElement = { meshoptDecoderLocation: btn.getAttribute('data-meshopt') };
      var s = document.createElement('script');
      s.type = 'module'; s.src = btn.getAttribute('data-viewer');
      s.onload = function () {
        var mv = document.createElement('model-viewer');
        mv.setAttribute('src', src);
        mv.setAttribute('alt', box.getAttribute('data-alt') || '3D model');
        mv.setAttribute('camera-controls', '');
        mv.setAttribute('camera-orbit', '128deg 62deg 105%');
        mv.setAttribute('field-of-view', '24deg');
        mv.setAttribute('environment-image', 'neutral');
        mv.setAttribute('exposure', '0.82');
        mv.setAttribute('shadow-intensity', '0.6');
        mv.setAttribute('interaction-prompt', 'none');
        mv.addEventListener('load', function () {
          var pic = box.querySelector('picture'); if (pic) pic.remove();
          btn.remove(); say('3D model loaded. Drag to rotate, scroll or pinch to zoom.');
        });
        box.appendChild(mv);
      };
      s.onerror = function () { btn.textContent = 'Could not load the model'; };
      document.head.appendChild(s);
    });
  });
})();
