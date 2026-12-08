/* ==========================================================================
   مكتب إبداع — مشهد المكتب (isometric SVG) على شكل غرفة زجاج بأرضية زرقاء
   ========================================================================== */
(function () {
  'use strict';

  var COS30 = Math.cos(Math.PI / 6), SIN30 = 0.5;

  var COLS = 4, ROWS = 3;
  var SX = 186, SY = 162;
  var DW = 128, DD = 88, DH = 42;
  var PAD = 70;                 // مسافة حوالين المكاتب جوه الغرفة
  var WALL_H = 150;

  var C = {
    surround: '#3b4048',
    surroundLine: '#4a5058',
    floor: '#a9c1f7',
    floorLine: '#ffffff',
    deskTop: '#f5f8fc',
    deskA: '#dde4ee',
    deskB: '#c6d0de',
    monitor: '#1d2733',
    screen: '#dbe9ff',
    chair: '#2f6bf6',
    chairDark: '#1d4fc4',
    label: '#1e293b',
    glass: 'rgba(216,232,255,.34)',
    frame: '#eef4ff'
  };

  var SHIRTS = ['#3f6fd0', '#5b86d8', '#2f5cb8', '#6b93e0', '#3560bd', '#4a7bd6',
                '#2b4fa8', '#5f8ce0', '#3a68c8', '#4877d4', '#31599f', '#5479cc'];
  var SKIN = ['#f0c9a4', '#e0b48c', '#c99772', '#f4d3b0'];

  function iso(x, y, z) { return [(x - y) * COS30, (x + y) * SIN30 - (z || 0)]; }
  function pt(x, y, z) { var p = iso(x, y, z); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
  function poly(points, attrs) { return '<polygon points="' + points.join(' ') + '" ' + attrs + '/>'; }
  function quad(x0, y0, x1, y1, z, attrs) {
    return poly([pt(x0, y0, z), pt(x1, y0, z), pt(x1, y1, z), pt(x0, y1, z)], attrs);
  }
  function box(x, y, w, d, h, z0, top, a, b) {
    var zt = (z0 || 0) + h, zb = z0 || 0;
    return poly([pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x + w, y + d, zb), pt(x + w, y, zb)], 'fill="' + b + '"') +
           poly([pt(x, y + d, zt), pt(x + w, y + d, zt), pt(x + w, y + d, zb), pt(x, y + d, zb)], 'fill="' + a + '"') +
           poly([pt(x, y, zt), pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x, y + d, zt)], 'fill="' + top + '" class="desk-face-top"');
  }

  function defs() {
    return '<defs>' +
      '<linearGradient id="surG" x1="0" y1="0" x2="0.3" y2="1">' +
        '<stop offset="0%" stop-color="#454b54"/><stop offset="100%" stop-color="#33383f"/></linearGradient>' +
      '<linearGradient id="flrG" x1="0" y1="0" x2="0.4" y2="1">' +
        '<stop offset="0%" stop-color="#b6cbfb"/><stop offset="60%" stop-color="#a2bbf4"/>' +
        '<stop offset="100%" stop-color="#93aeee"/></linearGradient>' +
      '<linearGradient id="glassG" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#e8f2ff" stop-opacity=".48"/>' +
        '<stop offset="100%" stop-color="#cfe2ff" stop-opacity=".22"/></linearGradient>' +
      '<filter id="sh" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="gl" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="12"/></filter>' +
      '</defs>';
  }

  /* كرسي مكتب أزرق */
  function chair(cx, cy) {
    var a = iso(cx, cy, 0), ax = a[0], ay = a[1], s = '';
    s += '<ellipse cx="' + ax.toFixed(1) + '" cy="' + (ay + 2).toFixed(1) + '" rx="17" ry="6" fill="#1b2735" opacity=".28"/>';
    s += '<rect x="' + (ax - 15).toFixed(1) + '" y="' + (ay - 30).toFixed(1) + '" width="30" height="26" rx="9" fill="' + C.chair + '"/>';
    s += '<rect x="' + (ax - 12).toFixed(1) + '" y="' + (ay - 8).toFixed(1) + '" width="24" height="9" rx="4" fill="' + C.chairDark + '"/>';
    s += '<rect x="' + (ax - 2).toFixed(1) + '" y="' + (ay - 2).toFixed(1) + '" width="4" height="8" fill="#9aa7b8"/>';
    return s;
  }

  /* الشخص الجالس */
  function person(cx, cy, shirt, skin) {
    var a = iso(cx, cy, 0), ax = a[0], ay = a[1], s = '';
    s += '<path d="M' + (ax - 12).toFixed(1) + ',' + (ay - 12).toFixed(1) + ' q0,-24 12,-24 q12,0 12,24 z" fill="' + shirt + '"/>';
    s += '<circle cx="' + ax.toFixed(1) + '" cy="' + (ay - 42).toFixed(1) + '" r="8.5" fill="' + skin + '"/>';
    s += '<path d="M' + (ax - 8.5).toFixed(1) + ',' + (ay - 43).toFixed(1) + ' a8.5,8.5 0 0 1 17,0 z" fill="#2a2f3a"/>';
    return s;
  }

  function desk(dept, px, py, i, activeId) {
    var cx = px + DW / 2, cy = py + DD / 2;
    var g = iso(cx, cy, 0);
    var s = [];
    var shirt = SHIRTS[i % SHIRTS.length], skin = SKIN[i % SKIN.length];

    s.push('<g class="desk' + (dept.id === activeId ? ' is-active' : '') + '" data-dept="' + dept.id +
           '" tabindex="0" role="button" aria-label="' + dept.name + '">');
    s.push('<ellipse class="desk-glow" cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 6).toFixed(1) +
           '" rx="112" ry="46" fill="#2f6bf6" filter="url(#gl)"/>');
    s.push('<ellipse cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 8).toFixed(1) +
           '" rx="84" ry="30" fill="#1b2735" opacity=".26" filter="url(#sh)"/>');

    s.push(chair(cx, py - 22));
    s.push(person(cx, py - 22, shirt, skin));
    s.push(box(px, py, DW, DD, DH, 0, C.deskTop, C.deskA, C.deskB));
    // شاشة سودا على ستاند
    s.push(box(px + DW / 2 - 6, py + 30, 12, 10, 12, DH, '#8f9aab', '#6f7a8b', '#5b6575'));
    s.push(box(px + DW / 2 - 26, py + 26, 52, 7, 30, DH + 10, C.monitor, '#111a24', '#0d151d'));
    s.push(poly([pt(px + DW / 2 - 23, py + 34, DH + 38), pt(px + DW / 2 + 23, py + 34, DH + 38),
                 pt(px + DW / 2 + 23, py + 34, DH + 14), pt(px + DW / 2 - 23, py + 34, DH + 14)],
                'fill="' + C.screen + '" opacity=".9"'));
    // كيبورد + كوب
    s.push(quad(px + DW / 2 - 22, py + 50, px + DW / 2 + 22, py + 64, DH + 1, 'fill="#c9d3e2"'));
    s.push(box(px + DW - 26, py + 20, 12, 12, 11, DH, '#ffffff', '#e3e9f3', '#cfd8e6'));
    s.push('</g>');
    return s.join('');
  }

  function label(dept, px, py, activeId) {
    var p = iso(px + DW / 2, py + DD / 2, DH + 46);
    var w = Math.max(76, dept.name.length * 6.9 + 18);
    var x = p[0] - w / 2, y = p[1] - 26;
    return '<g class="desk-label' + (dept.id === activeId ? ' active' : '') + '" pointer-events="none">' +
      '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) +
      '" height="21" rx="5" fill="' + C.label + '" opacity=".95"/>' +
      '<path d="M' + (p[0] - 4).toFixed(1) + ',' + (y + 21).toFixed(1) + ' L' + (p[0] + 4).toFixed(1) + ',' +
      (y + 21).toFixed(1) + ' L' + p[0].toFixed(1) + ',' + (y + 27).toFixed(1) + ' Z" fill="' + C.label + '" opacity=".95"/>' +
      '<text x="' + p[0].toFixed(1) + '" y="' + (y + 15).toFixed(1) +
      '" text-anchor="middle" direction="rtl" fill="#ffffff" font-size="10.5" font-weight="700" ' +
      'font-family="Cairo, system-ui, sans-serif">قسم ' + dept.name + '</text></g>';
  }

  function plant(x, y, scale) {
    var b = iso(x, y, 0), k = scale || 1, s = '';
    s += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] + 4).toFixed(1) + '" rx="' + (20 * k).toFixed(0) +
         '" ry="' + (7 * k).toFixed(0) + '" fill="#1b2735" opacity=".22" filter="url(#sh)"/>';
    s += box(x, y, 22 * k, 22 * k, 20 * k, 0, '#f0f4fa', '#d8e0ec', '#c3cddc');
    s += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] - 34 * k).toFixed(1) + '" rx="' + (13 * k).toFixed(0) +
         '" ry="' + (18 * k).toFixed(0) + '" fill="#2f8f62"/>';
    s += '<ellipse cx="' + (b[0] - 10 * k).toFixed(1) + '" cy="' + (b[1] - 26 * k).toFixed(1) + '" rx="' + (9 * k).toFixed(0) +
         '" ry="' + (13 * k).toFixed(0) + '" fill="#267a52" transform="rotate(-24 ' + (b[0] - 10 * k).toFixed(1) + ' ' + (b[1] - 26 * k).toFixed(1) + ')"/>';
    s += '<ellipse cx="' + (b[0] + 10 * k).toFixed(1) + '" cy="' + (b[1] - 28 * k).toFixed(1) + '" rx="' + (8 * k).toFixed(0) +
         '" ry="' + (12 * k).toFixed(0) + '" fill="#38a06f" transform="rotate(22 ' + (b[0] + 10 * k).toFixed(1) + ' ' + (b[1] - 28 * k).toFixed(1) + ')"/>';
    return s;
  }

  /* لوحة ملاحظات ملونة على حيطة زجاج */
  function board(along, fixed, from, to, z0, z1, axis) {
    var s = '';
    function P(a, z) { return axis === 'y' ? pt(a, fixed, z) : pt(fixed, a, z); }
    s += poly([P(from, z0), P(to, z0), P(to, z1), P(from, z1)],
              'fill="#ffffff" fill-opacity=".88" stroke="#e3ebf7" stroke-width="2"');
    var cols = ['#ff9ec4', '#ffd166', '#7fb0ff', '#86e0b0', '#c9a7ff', '#ffb27a'];
    var n = 0;
    for (var a = from + 8; a < to - 12 && n < 12; a += 17) {
      for (var z = z1 - 16; z > z0 + 8 && n < 12; z -= 16) {
        s += poly([P(a, z), P(a + 12, z), P(a + 12, z - 12), P(a, z - 12)],
                  'fill="' + cols[n % cols.length] + '" opacity=".92"');
        n++;
      }
    }
    return s;
  }

  function build(container, depts, opts) {
    opts = opts || {};
    var activeId = opts.activeId || null;
    var maxPx = (COLS - 1) * SX + DW;
    var maxPy = (ROWS - 1) * SY + DD;
    var rx0 = -PAD, ry0 = -PAD, rx1 = maxPx + PAD, ry1 = maxPy + PAD;

    var p = [];
    p.push(defs());

    // الأرضية الخارجية الداكنة
    var O = 2600;
    p.push(quad(rx0 - O, ry0 - O, rx1 + O, ry1 + O, 0, 'fill="url(#surG)"'));
    var sl = [];
    for (var sx = rx0 - 900; sx <= rx1 + 900; sx += 90) {
      sl.push('<line x1="' + iso(sx, ry0 - 900, 0)[0].toFixed(1) + '" y1="' + iso(sx, ry0 - 900, 0)[1].toFixed(1) +
              '" x2="' + iso(sx, ry1 + 900, 0)[0].toFixed(1) + '" y2="' + iso(sx, ry1 + 900, 0)[1].toFixed(1) + '"/>');
    }
    for (var sy = ry0 - 900; sy <= ry1 + 900; sy += 90) {
      sl.push('<line x1="' + iso(rx0 - 900, sy, 0)[0].toFixed(1) + '" y1="' + iso(rx0 - 900, sy, 0)[1].toFixed(1) +
              '" x2="' + iso(rx1 + 900, sy, 0)[0].toFixed(1) + '" y2="' + iso(rx1 + 900, sy, 0)[1].toFixed(1) + '"/>');
    }
    p.push('<g stroke="' + C.surroundLine + '" stroke-opacity=".55" stroke-width="1">' + sl.join('') + '</g>');

    // أرضية الغرفة الزرقاء
    p.push(quad(rx0, ry0, rx1, ry1, 0, 'fill="url(#flrG)"'));
    var fl = [];
    for (var gx = rx0; gx <= rx1; gx += 56) {
      fl.push('<line x1="' + iso(gx, ry0, 0)[0].toFixed(1) + '" y1="' + iso(gx, ry0, 0)[1].toFixed(1) +
              '" x2="' + iso(gx, ry1, 0)[0].toFixed(1) + '" y2="' + iso(gx, ry1, 0)[1].toFixed(1) + '"/>');
    }
    for (var gy = ry0; gy <= ry1; gy += 56) {
      fl.push('<line x1="' + iso(rx0, gy, 0)[0].toFixed(1) + '" y1="' + iso(rx0, gy, 0)[1].toFixed(1) +
              '" x2="' + iso(rx1, gy, 0)[0].toFixed(1) + '" y2="' + iso(rx1, gy, 0)[1].toFixed(1) + '"/>');
    }
    p.push('<g stroke="' + C.floorLine + '" stroke-opacity=".42" stroke-width="1">' + fl.join('') + '</g>');

    // الحيطة الزجاجية الشمالية
    p.push(poly([pt(rx0, ry0, 0), pt(rx1, ry0, 0), pt(rx1, ry0, WALL_H), pt(rx0, ry0, WALL_H)], 'fill="url(#glassG)"'));
    // الحيطة الزجاجية الغربية
    p.push(poly([pt(rx0, ry0, 0), pt(rx0, ry1, 0), pt(rx0, ry1, WALL_H), pt(rx0, ry0, WALL_H)], 'fill="url(#glassG)"'));

    // إطارات الزجاج
    var fr = [];
    for (var mx = rx0; mx <= rx1; mx += 105) {
      fr.push('<line x1="' + iso(mx, ry0, 0)[0].toFixed(1) + '" y1="' + iso(mx, ry0, 0)[1].toFixed(1) +
              '" x2="' + iso(mx, ry0, WALL_H)[0].toFixed(1) + '" y2="' + iso(mx, ry0, WALL_H)[1].toFixed(1) + '"/>');
    }
    for (var my = ry0; my <= ry1; my += 105) {
      fr.push('<line x1="' + iso(rx0, my, 0)[0].toFixed(1) + '" y1="' + iso(rx0, my, 0)[1].toFixed(1) +
              '" x2="' + iso(rx0, my, WALL_H)[0].toFixed(1) + '" y2="' + iso(rx0, my, WALL_H)[1].toFixed(1) + '"/>');
    }
    fr.push('<line x1="' + iso(rx0, ry0, WALL_H)[0].toFixed(1) + '" y1="' + iso(rx0, ry0, WALL_H)[1].toFixed(1) +
            '" x2="' + iso(rx1, ry0, WALL_H)[0].toFixed(1) + '" y2="' + iso(rx1, ry0, WALL_H)[1].toFixed(1) + '"/>');
    fr.push('<line x1="' + iso(rx0, ry0, WALL_H)[0].toFixed(1) + '" y1="' + iso(rx0, ry0, WALL_H)[1].toFixed(1) +
            '" x2="' + iso(rx0, ry1, WALL_H)[0].toFixed(1) + '" y2="' + iso(rx0, ry1, WALL_H)[1].toFixed(1) + '"/>');
    fr.push('<line x1="' + iso(rx0, ry0, 0)[0].toFixed(1) + '" y1="' + iso(rx0, ry0, 0)[1].toFixed(1) +
            '" x2="' + iso(rx1, ry0, 0)[0].toFixed(1) + '" y2="' + iso(rx1, ry0, 0)[1].toFixed(1) + '"/>');
    fr.push('<line x1="' + iso(rx0, ry0, 0)[0].toFixed(1) + '" y1="' + iso(rx0, ry0, 0)[1].toFixed(1) +
            '" x2="' + iso(rx0, ry1, 0)[0].toFixed(1) + '" y2="' + iso(rx0, ry1, 0)[1].toFixed(1) + '"/>');
    p.push('<g stroke="' + C.frame + '" stroke-opacity=".92" stroke-width="2.6">' + fr.join('') + '</g>');

    // لوحات على الحيطة
    p.push(board(null, ry0, rx0 + 40, rx0 + 190, 40, 130, 'y'));
    p.push(board(null, ry0, rx1 - 230, rx1 - 90, 40, 130, 'y'));
    p.push(board(null, rx0, ry0 + 60, ry0 + 210, 40, 130, 'x'));

    // نباتات
    p.push(plant(rx0 + 26, ry1 - 40, 1.15));
    p.push(plant(rx1 - 26, ry1 - 60, 1));
    p.push(plant(rx0 + 30, ry0 + 40, .85));
    p.push(plant(rx1 - 40, ry0 + 30, .9));

    var list = [];
    for (var i = 0; i < depts.length && i < COLS * ROWS; i++) {
      list.push({ dept: depts[i], px: (i % COLS) * SX, py: Math.floor(i / COLS) * SY, i: i });
    }
    list.slice().sort(function (a, b) { return (a.px + a.py) - (b.px + b.py); })
      .forEach(function (d) { p.push(desk(d.dept, d.px, d.py, d.i, activeId)); });

    // الأسماء فوق المكاتب
    list.forEach(function (d) { p.push(label(d.dept, d.px, d.py, activeId)); });

    container.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' +
      p.join('') + '</svg>';
    var svg = container.querySelector('svg');

    var bx = [iso(rx0, ry1, 0)[0], iso(rx1, ry0, 0)[0]];
    var by = [iso(rx0, ry0, WALL_H)[1], iso(rx1, ry1, 0)[1]];

    function fit() {
      var w = container.clientWidth || 1000, h = container.clientHeight || 600;
      var x0 = bx[0] - 26, x1 = bx[1] + 26;
      var y0 = by[0] - 26, y1 = by[1] + 26;
      var bw = x1 - x0, bh = y1 - y0, target = w / h;
      if (bw / bh < target) { var n = bh * target - bw; x0 -= n / 2; x1 += n / 2; }
      else { var n2 = bw / target - bh; y0 -= n2 / 2; y1 += n2 / 2; }
      var zoom = 0.94, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var w2 = (x1 - x0) * zoom, h2 = (y1 - y0) * zoom;
      svg.setAttribute('viewBox', (cx - w2 / 2).toFixed(0) + ' ' + (cy - h2 / 2).toFixed(0) + ' ' +
                       w2.toFixed(0) + ' ' + h2.toFixed(0));
    }
    fit();
    var rt = null;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 140); });

    Array.prototype.forEach.call(container.querySelectorAll('.desk'), function (el) {
      function choose() { if (opts.onSelect) opts.onSelect(el.getAttribute('data-dept')); }
      el.addEventListener('click', choose);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
      });
    });
  }

  window.OfficeScene = { build: build };
})();
