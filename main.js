// Orbit hero, ported from the OrbitHero React sample to plain JS.
(function () {
  var root = document.querySelector('.oh');
  if (!root) return;
  var spin = root.querySelector('.spin');

  // The design is a 1440x981 stage. Desktop: scale to width and crop the empty nav strip.
  // Mobile: show only the middle 880px around the head, text sits above in normal flow.
  function fit() {
    var w = root.clientWidth, mobile = w < 760;
    var s = mobile ? w / 880 : w / 1440, x = mobile ? -280 * s : 0, top = mobile ? 430 : 70;
    root.style.setProperty('--oh-s', s);
    root.style.setProperty('--oh-x', x + 'px');
    root.style.setProperty('--oh-y', -top * s + 'px');
    root.style.setProperty('--oh-h', (981 - top) * s + 'px');
  }
  fit();
  new ResizeObserver(fit).observe(root);

  var still = navigator.webdriver || /[?&]still/.test(location.search) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) root.classList.add('still');

  var ICON = '<svg viewBox="0 0 12 12"><path d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z" fill="#fff"/></svg>';
  var IMG = { m: 'assets/work-2.png', v: 'assets/work-1.png' };
  // [angle, arc, y, height, kind, extra]: business types I build for, plus screenshots of real work
  var P = [[-18.1, 33.5, -34.3, 84.2, 'card', ['ร้านนวด สปา', 'หาลูกค้าใหม่ทุกเดือน']],
    [-4.9, 29.2, 102, 74.5, 'card', ['คลินิกความงาม', 'โชว์รีวิวและโปรโมชัน']],
    [47.3, 38.9, 43.6, 74.1, 'card', ['ช่างแอร์', 'กดโทรได้ทันที']],
    [-41.5, 29.6, 86.4, 89.7, 'tile', 'm'], [44.3, 29, 157.6, 75.6, 'tile', 'v'],
    [-103.8, 24, -30, 92, 'card', ['ฟิตเนส', 'สมัครสมาชิกง่าย']], [112.6, 20.8, -22, 90, 'drk'], [-105.2, 21, 90.9, 73, 'tile', 'v'],
    [-127.3, 16, 72.5, 78, 'glass'], [115.5, 25, 120, 70, 'card', ['กวดวิชา', 'รับสมัครรอบใหม่']], [150, 22, -30, 92, 'card', ['รถเช่า', 'จองผ่านไลน์']],
    [178, 26, 70, 84, 'tile', 'm'], [-150, 22, -25, 100, 'glass'], [-175, 18, 150, 50, 'glass']];

  function inner(k, x, W, H) {
    if (k === 'card') return '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px"><div class="ct"><i>' + ICON + '</i><b style="top:' + (H / 2 - 21) + 'px">' + x[0] + '</b><small style="top:' + (H / 2 + 5) + 'px">' + x[1] + '</small></div></div>';
    if (k === 'tile') return '<div class="pn tile" style="width:' + W + 'px;height:' + H + 'px;background-image:url(' + IMG[x] + ')"></div>';
    return '<div class="pn ' + k + '" style="width:' + W + 'px;height:' + H + 'px"></div>';
  }

  // Each panel is cut into thin vertical strips on a cylinder of radius R so it bends around the head.
  var R = 339, MAXSTEP = 3.4, SPEED = 360 / 46, rad = Math.PI / 180;
  var path = document.createElement('div');
  path.className = 'path';
  path.style.cssText = 'width:' + 2 * (R + 3) + 'px;height:' + 2 * (R + 3) + 'px;left:' + -(R + 3) + 'px;top:' + -(R + 3) + 'px;transform:translateY(-52px) rotateX(90deg)';
  spin.parentNode.insertBefore(path, spin);

  var panels = P.map(function (p) {
    var phi = p[0], arc = p[1], y = p[2], H = p[3], n = Math.ceil(arc / MAXSTEP), d = arc / n,
      W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin(d * rad / 2) + 1.2, html = '';
    var el = document.createElement('div');
    el.className = 'pnl';
    for (var i = 0; i < n; i++) {
      var a = phi - arc / 2 + d * (i + .5);
      html += '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' + (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) + 'px;transform:rotateY(' + a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos(d * rad / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' + (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' + inner(p[4], p[5], W.toFixed(1), H) + '</div></div>';
    }
    el.innerHTML = html;
    spin.appendChild(el);
    return { el: el, phi: phi, back: null };
  });

  function place(a) {
    spin.style.transform = 'rotateY(' + a.toFixed(2) + 'deg)';
    panels.forEach(function (p) {
      var b = Math.cos((p.phi + a) * rad) < 0.02;
      if (b !== p.back) { p.back = b; p.el.classList.toggle('bk', b); }
    });
  }
  place(0);
  if (still) return;
  var t0 = performance.now();
  (function f(now) { place((now - t0) / 1000 * SPEED); requestAnimationFrame(f); })(t0);
})();

// Centre photos crossfade every 4s in a loop; skipped for reduced motion and ?still.
(function () {
  var imgs = document.querySelectorAll('.oh .men img'), i = 0;
  if (imgs.length < 2 || document.querySelector('.oh.still')) return;
  setInterval(function () {
    imgs[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on');
  }, 4000);
})();

// Click ripple on buttons, from the click point.
document.addEventListener('pointerdown', function (e) {
  var b = e.target.closest && e.target.closest('.btn, .ob, .call-bar');
  if (!b) return;
  var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
  b.appendChild(s);
  setTimeout(function () { s.remove(); }, 650);
});

// Hero buttons lean toward the cursor (desktop pointers only).
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.ob').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = ((e.clientX - r.left) / r.width - .5) * 10 + 'px ' + ((e.clientY - r.top) / r.height - .5) * 8 + 'px';
    });
    b.addEventListener('pointerleave', function () { b.style.translate = ''; });
  });
}

// Price: old price gets struck through, then the promo price appears, when the slip scrolls into view.
(function () {
  var slip = document.querySelector('.slip');
  if (!slip || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  slip.classList.add('pending');
  new IntersectionObserver(function (es, o) {
    if (es[0].isIntersecting) { slip.classList.remove('pending'); o.disconnect(); }
  }, { threshold: .5 }).observe(slip);
})();
