/* ==========================================================================
   مكتب إبداع — مشهد المكتب ثلاثي الأبعاد (isometric SVG)
   كل قسم = مكتب + شاشة + شخص + لوحة اسم. المشهد بيتمطّط على مقاس الشاشة.
   ========================================================================== */
(function () {
  'use strict';

  var COS30 = Math.cos(Math.PI / 6);
  var SIN30 = 0.5;

  var COLS = 4, ROWS = 3;
  var SX = 200, SY = 170;
  var DW = 140, DD = 96, DH = 42;
  var ROOM = { x0: -320, x1: 1080, y0: -280, y1: 760 };
  var WALL_H = 620;

  var SHIRTS = ['#4a80e6', '#5a90ea', '#3f6fd0', '#6699ee', '#3a63c2', '#4f83dd',
                '#6b8ce6', '#3560bd', '#4f8ae0', '#4472d6', '#5b85e8', '#4269cc'];

  function iso(x, y, z) {
    return [(x - y) * COS30, (x + y) * SIN30 - (z || 0)];
  }
  function pt(x, y, z) {
    var p = iso(x, y, z);
    return p[0].toFixed(1) + ',' + p[1].toFixed(1);
  }
  function poly(points, attrs) {
    return '<polygon points="' + points.join(' ') + '" ' + attrs + '/>';
  }
  function box(x, y, w, d, h, z0, top, a, b) {
    var zt = (z0 || 0) + h, zb = z0 || 0;
    return poly([pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x + w, y + d, zb), pt(x + w, y, zb)], 'fill="' + b + '"') +
           poly([pt(x, y + d, zt), pt(x + w, y + d, zt), pt(x + w, y + d, zb), pt(x, y + d, zb)], 'fill="' + a + '"') +
           poly([pt(x, y, zt), pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x, y + d, zt)], 'fill="' + top + '" class="desk-face-top"');
  }

  function defs() {
    return '<defs>' +
      '<linearGradient id="floorG" x1="0" y1="0" x2="0.35" y2="1">' +
        '<stop offset="0%" stop-color="#1d4184"/><stop offset="45%" stop-color="#16356c"/>' +
        '<stop offset="100%" stop-color="#0b1d42"/></linearGradient>' +
      '<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#20458a"/><stop offset="70%" stop-color="#122c5e"/>' +
        '<stop offset="100%" stop-color="#0e2350"/></linearGradient>' +
      '<linearGradient id="wallG2" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#183a78"/><stop offset="100%" stop-color="#0b1e45"/></linearGradient>' +
      '<linearGradient id="screenG" x1="0" y1="0" x2="0.2" y2="1">' +
        '<stop offset="0%" stop-color="#f2f7ff"/><stop offset="100%" stop-color="#9dc0ff"/></linearGradient>' +
      '<radialGradient id="poolG" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#8fb6ff" stop-opacity=".30"/>' +
        '<stop offset="100%" stop-color="#8fb6ff" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="topG" cx="50%" cy="0%" r="85%">' +
        '<stop offset="0%" stop-color="#a8c6ff" stop-opacity=".22"/>' +
        '<stop offset="100%" stop-color="#a8c6ff" stop-opacity="0"/></radialGradient>' +
      '<filter id="soft" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="10"/></filter>' +
      '<filter id="glow" x="-90%" y="-90%" width="280%" height="280%"><feGaussianBlur stdDeviation="14"/></filter>' +
      '</defs>';
  }

  function character(cx, cy, shirt) {
    var a = iso(cx, cy, 0), ax = a[0], ay = a[1];
    var s = [];
    // كرسي
    s.push('<ellipse cx="' + ax.toFixed(1) + '" cy="' + (ay + 3).toFixed(1) + '" rx="26" ry="9" fill="#081a36" opacity=".85"/>');
    s.push('<rect x="' + (ax - 20).toFixed(1) + '" y="' + (ay - 46).toFixed(1) + '" width="40" height="34" rx="12" fill="#1b3a72" opacity=".95"/>');
    // جسم
    s.push('<path d="M' + (ax - 17).toFixed(1) + ',' + ay.toFixed(1) + ' q0,-40 17,-40 q17,0 17,40 z" fill="' + shirt + '"/>');
    s.push('<rect x="' + (ax - 15).toFixed(1) + '" y="' + (ay - 56).toFixed(1) + '" width="30" height="30" rx="11" fill="' + shirt + '"/>');
    // راس وشعر
    s.push('<circle cx="' + ax.toFixed(1) + '" cy="' + (ay - 66).toFixed(1) + '" r="11.5" fill="#f2cda8"/>');
    s.push('<path d="M' + (ax - 11.5).toFixed(1) + ',' + (ay - 67).toFixed(1) +
           ' a11.5,11.5 0 0 1 23,0 z" fill="#16233f"/>');
    return s.join('');
  }

  function deskGroup(dept, px, py, index, activeId) {
    var s = [];
    var cx = px + DW / 2;
    var g = iso(cx, py + DD / 2, 0);
    var shirt = SHIRTS[index % SHIRTS.length];

    s.push('<g class="desk' + (dept.id === activeId ? ' is-active' : '') + '" data-dept="' + dept.id +
           '" tabindex="0" role="button" aria-label="' + dept.name + '">');
    s.push('<ellipse class="desk-glow" cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 8).toFixed(1) +
           '" rx="132" ry="56" fill="#3d7bff" filter="url(#glow)"/>');
    s.push('<ellipse cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 12).toFixed(1) +
           '" rx="104" ry="38" fill="#030c1e" opacity=".5" filter="url(#soft)"/>');

    s.push(character(cx, py - 24, shirt));
    s.push(box(px, py, DW, DD, DH, 0, '#4a80e6', '#2f5cb8', '#22468f'));
    // درج المكتب
    s.push(poly([pt(px + 14, py + DD, DH - 8), pt(px + DW - 14, py + DD, DH - 8),
                 pt(px + DW - 14, py + DD, DH - 26), pt(px + 14, py + DD, DH - 26)],
                'fill="#24478f" opacity=".9"'));
    // شاشة
    s.push(box(px + 30, py + 26, 56, 8, 34, DH, '#cfe0ff', '#7fa6e8', '#5f86cc'));
    s.push(poly([pt(px + 33, py + 34, DH + 31), pt(px + 83, py + 34, DH + 31),
                 pt(px + 83, py + 34, DH + 9), pt(px + 33, py + 34, DH + 9)],
                'fill="url(#screenG)" opacity=".95"'));
    // كيبورد
    s.push(poly([pt(px + 34, py + 52, DH + 1), pt(px + 82, py + 52, DH + 1),
                 pt(px + 82, py + 66, DH + 1), pt(px + 34, py + 66, DH + 1)], 'fill="#1b3a72" opacity=".85"'));
    // كوب
    s.push(box(px + 104, py + 24, 15, 15, 13, DH, '#ffd88a', '#e0a94f', '#b9862f'));
    s.push('</g>');
    return s.join('');
  }

  function plate(dept, px, py, activeId) {
    var p = iso(px + DW / 2, py + DD, 0);
    var w = Math.max(84, dept.name.length * 7.6 + 20);
    return '<g class="desk-plate-wrap" data-for="' + dept.id + '" pointer-events="none">' +
      '<g class="desk-plate' + (dept.id === activeId ? ' active' : '') + '">' +
      '<rect class="desk-plate-bg" x="' + (p[0] - w / 2).toFixed(1) + '" y="' + (p[1] + 14).toFixed(1) +
      '" width="' + w.toFixed(1) + '" height="28" rx="9"/>' +
      '<text class="desk-plate-text" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 33).toFixed(1) +
      '" text-anchor="middle" direction="rtl">' + dept.name + '</text>' +
      '</g></g>';
  }

  function plant(x, y) {
    var b = iso(x, y, 0), s = '';
    s += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] + 5).toFixed(1) + '" rx="28" ry="10" fill="#030c1e" opacity=".45" filter="url(#soft)"/>';
    s += box(x, y, 26, 26, 26, 0, '#2f5cb0', '#20447f', '#183463');
    s += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] - 52).toFixed(1) + '" rx="16" ry="22" fill="#2f8060"/>';
    s += '<ellipse cx="' + (b[0] - 13).toFixed(1) + '" cy="' + (b[1] - 40).toFixed(1) + '" rx="11" ry="16" fill="#276b4d" transform="rotate(-24 ' + (b[0] - 13).toFixed(1) + ' ' + (b[1] - 40).toFixed(1) + ')"/>';
    s += '<ellipse cx="' + (b[0] + 13).toFixed(1) + '" cy="' + (b[1] - 42).toFixed(1) + '" rx="10" ry="15" fill="#37946c" transform="rotate(22 ' + (b[0] + 13).toFixed(1) + ' ' + (b[1] - 42).toFixed(1) + ')"/>';
    return s;
  }

  function build(container, depts, opts) {
    opts = opts || {};
    var activeId = opts.activeId || null;
    var maxPx = (COLS - 1) * SX + DW;
    var maxPy = (ROWS - 1) * SY + DD;

    var parts = [];
    parts.push(defs());

    // أرضية كبيرة تغطي أي مقاس شاشة
    var FX0 = ROOM.x0 - 2600, FX1 = ROOM.x1 + 2600;
    var FY0 = ROOM.y0 - 2600, FY1 = ROOM.y1 + 2600;
    parts.push(poly([pt(FX0, FY0, 0), pt(FX1, FY0, 0), pt(FX1, FY1, 0), pt(FX0, FY1, 0)], 'fill="url(#floorG)"'));

    // شبكة الأرضية
    var grid = [];
    for (var gx = ROOM.x0; gx <= ROOM.x1; gx += 72) {
      grid.push('<line x1="' + iso(gx, ROOM.y0, 0)[0].toFixed(1) + '" y1="' + iso(gx, ROOM.y0, 0)[1].toFixed(1) +
                '" x2="' + iso(gx, ROOM.y1, 0)[0].toFixed(1) + '" y2="' + iso(gx, ROOM.y1, 0)[1].toFixed(1) + '"/>');
    }
    for (var gy = ROOM.y0; gy <= ROOM.y1; gy += 72) {
      grid.push('<line x1="' + iso(ROOM.x0, gy, 0)[0].toFixed(1) + '" y1="' + iso(ROOM.x0, gy, 0)[1].toFixed(1) +
                '" x2="' + iso(ROOM.x1, gy, 0)[0].toFixed(1) + '" y2="' + iso(ROOM.x1, gy, 0)[1].toFixed(1) + '"/>');
    }
    parts.push('<g stroke="#a9c6ff" stroke-opacity=".075" stroke-width="1">' + grid.join('') + '</g>');

    // سجادة تحت المكاتب
    parts.push(poly([pt(-70, -70, 0), pt(maxPx + 70, -70, 0), pt(maxPx + 70, maxPy + 70, 0), pt(-70, maxPy + 70, 0)],
                    'fill="#2f6bf6" fill-opacity=".10" stroke="#7fb0ff" stroke-opacity=".22" stroke-width="3"'));
    parts.push(poly([pt(-20, -20, 0), pt(maxPx + 20, -20, 0), pt(maxPx + 20, maxPy + 20, 0), pt(-20, maxPy + 20, 0)],
                    'fill="none" stroke="#9dc4ff" stroke-opacity=".14" stroke-width="2"'));

    // الحيطة الشمالية (خلف المكاتب)
    parts.push(poly([pt(FX0, ROOM.y0, 0), pt(FX1, ROOM.y0, 0), pt(FX1, ROOM.y0, WALL_H), pt(FX0, ROOM.y0, WALL_H)],
                    'fill="url(#wallG)"'));
    // الحيطة الغربية
    parts.push(poly([pt(ROOM.x0, FY0, 0), pt(ROOM.x0, FY1, 0), pt(ROOM.x0, FY1, WALL_H), pt(ROOM.x0, FY0, WALL_H)],
                    'fill="url(#wallG2)"'));

    // برواز أسفل الحيطة
    parts.push(poly([pt(FX0, ROOM.y0, 0), pt(FX1, ROOM.y0, 0), pt(FX1, ROOM.y0, 16), pt(FX0, ROOM.y0, 16)],
                    'fill="#0d2247" opacity=".85"'));
    parts.push(poly([pt(ROOM.x0, FY0, 0), pt(ROOM.x0, FY1, 0), pt(ROOM.x0, FY1, 16), pt(ROOM.x0, FY0, 16)],
                    'fill="#0b1d3f" opacity=".85"'));

    // شباك على الحيطة الشمالية
    (function () {
      var x0 = -110, x1 = 150, z0 = 120, z1 = 215;
      parts.push(poly([pt(x0, ROOM.y0, z0), pt(x1, ROOM.y0, z0), pt(x1, ROOM.y0, z1), pt(x0, ROOM.y0, z1)],
                      'fill="#0a1c3c" stroke="#7ba6ea" stroke-opacity=".6" stroke-width="3"'));
      parts.push(poly([pt(x0 + 10, ROOM.y0, z0 + 10), pt(x1 - 10, ROOM.y0, z0 + 10),
                       pt(x1 - 10, ROOM.y0, z1 - 10), pt(x0 + 10, ROOM.y0, z1 - 10)],
                      'fill="#1a4a8c" opacity=".85"'));
      parts.push('<line x1="' + iso((x0 + x1) / 2, ROOM.y0, z0)[0].toFixed(1) + '" y1="' + iso((x0 + x1) / 2, ROOM.y0, z0)[1].toFixed(1) +
                 '" x2="' + iso((x0 + x1) / 2, ROOM.y0, z1)[0].toFixed(1) + '" y2="' + iso((x0 + x1) / 2, ROOM.y0, z1)[1].toFixed(1) +
                 '" stroke="#7ba6ea" stroke-opacity=".55" stroke-width="3"/>');
    })();

    // لوحة إعلانات على الحيطة (بدون كلام)
    (function () {
      var x0 = 330, x1 = 620, z0 = 120, z1 = 215;
      parts.push(poly([pt(x0, ROOM.y0, z0), pt(x1, ROOM.y0, z0), pt(x1, ROOM.y0, z1), pt(x0, ROOM.y0, z1)],
                      'fill="#e9f1ff" opacity=".14" stroke="#9dc0ff" stroke-opacity=".35" stroke-width="2"'));
      var lines = [[360, 430, 190], [360, 560, 165], [360, 520, 140]];
      lines.forEach(function (l) {
        parts.push('<line x1="' + iso(l[0], ROOM.y0, l[2])[0].toFixed(1) + '" y1="' + iso(l[0], ROOM.y0, l[2])[1].toFixed(1) +
                   '" x2="' + iso(l[1], ROOM.y0, l[2])[0].toFixed(1) + '" y2="' + iso(l[1], ROOM.y0, l[2])[1].toFixed(1) +
                   '" stroke="#cfe0ff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>');
      });
    })();

    // براويز على الحيطة
    [[-60, 60], [120, 250], [700, 830]].forEach(function (r) {
      var x0 = r[0], x1 = r[1], z0 = 60, z1 = 118;
      parts.push(poly([pt(x0, ROOM.y0, z0), pt(x1, ROOM.y0, z0), pt(x1, ROOM.y0, z1), pt(x0, ROOM.y0, z1)],
                      'fill="#8fb6ff" fill-opacity=".13" stroke="#9dc0ff" stroke-opacity=".34" stroke-width="2"'));
      parts.push('<line x1="' + iso(x0 + 12, ROOM.y0, (z0 + z1) / 2)[0].toFixed(1) + '" y1="' + iso(x0 + 12, ROOM.y0, (z0 + z1) / 2)[1].toFixed(1) +
                 '" x2="' + iso(x1 - 12, ROOM.y0, (z0 + z1) / 2)[0].toFixed(1) + '" y2="' + iso(x1 - 12, ROOM.y0, (z0 + z1) / 2)[1].toFixed(1) +
                 '" stroke="#cfe0ff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>');
    });

    // ضوء
    parts.push('<ellipse cx="' + iso(maxPx / 2, maxPy / 2, 0)[0].toFixed(0) + '" cy="' +
               iso(maxPx / 2, maxPy / 2, 0)[1].toFixed(0) + '" rx="560" ry="300" fill="url(#poolG)"/>');

    var list = [];
    for (var i = 0; i < depts.length && i < COLS * ROWS; i++) {
      list.push({ dept: depts[i], px: (i % COLS) * SX, py: Math.floor(i / COLS) * SY, i: i });
    }
    var sorted = list.slice().sort(function (a, b) { return (a.px + a.py) - (b.px + b.py); });

    parts.push(plant(ROOM.x0 + 60, ROOM.y1 - 120));
    parts.push(plant(ROOM.x1 - 60, ROOM.y0 + 40));
    parts.push(plant(-60, 700));
    parts.push(plant(880, -60));
    parts.push(plant(880, 620));

    sorted.forEach(function (d) {
      parts.push(deskGroup(d.dept, d.px, d.py, d.i, activeId));
    });

    // لوحات الأسماء فوق كل حاجة
    list.forEach(function (d) { parts.push(plate(d.dept, d.px, d.py, activeId)); });

    container.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' +
      parts.join('') + '</svg>';
    var svg = container.querySelector('svg');

    // مقاس المشهد: حوالين المكاتب، ومطمّن على نسبة الشاشة
    var bx = [iso(0, maxPy, 0)[0], iso(maxPx, 0, 0)[0]];
    var by = [iso(0, 0, DH + 78)[1], iso(maxPx, maxPy, 0)[1] + 58];
    var padX = 70, padY = 46;

    function fit() {
      var w = container.clientWidth || 1000;
      var h = container.clientHeight || 600;
      var x0 = bx[0] - padX, x1 = bx[1] + padX;
      var y0 = by[0] - padY, y1 = by[1] + padY;
      var bw = x1 - x0, bh = y1 - y0;
      var target = w / h;
      if (bw / bh < target) {
        var need = bh * target - bw;
        x0 -= need / 2; x1 += need / 2;
      } else {
        var need2 = bw / target - bh;
        y0 -= need2 / 2; y1 += need2 / 2;
      }
      // تقريب بسيط: يقلّل الفراغ حوالين المكاتب
      var zoom = 0.90;
      var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      var w2 = (x1 - x0) * zoom, h2 = (y1 - y0) * zoom;
      svg.setAttribute('viewBox', (cx - w2 / 2).toFixed(0) + ' ' + (cy - h2 / 2).toFixed(0) + ' ' +
                       w2.toFixed(0) + ' ' + h2.toFixed(0));
    }
    fit();

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(fit, 140);
    });

    // ضبط عرض لوحات الأسماء على النص الحقيقي
    Array.prototype.forEach.call(container.querySelectorAll('.desk-plate'), function (g) {
      var t = g.querySelector('text'), r = g.querySelector('rect');
      if (!t || !r) return;
      try {
        var b = t.getBBox();
        var pad = 13;
        r.setAttribute('x', (b.x - pad).toFixed(1));
        r.setAttribute('width', (b.width + pad * 2).toFixed(1));
      } catch (e) { /* ignore */ }
    });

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
