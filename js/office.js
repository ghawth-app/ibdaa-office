/* ==========================================================================
   مكتب إبداع — مشهد المكتب ثلاثي الأبعاد (isometric SVG)
   بيتبني بالكود: كل قسم = مكتب + كرسي + شخص + لوحة اسم.
   ========================================================================== */
(function () {
  'use strict';

  var COS30 = Math.cos(Math.PI / 6);
  var SIN30 = 0.5;

  var COLS = 4;
  var ROWS = 3;
  var SX = 210;      // مسافة بين المكاتب على محور x
  var SY = 180;      // مسافة بين المكاتب على محور y
  var DW = 150;      // عرض المكتب
  var DD = 104;      // عمق المكتب
  var DH = 46;       // ارتفاع سطح المكتب
  var WALL_X = -120;
  var WALL_Y = -120;
  var WALL_H = 210;

  var SHIRTS = ['#3f74dd', '#4c8be0', '#3a63c4', '#5b8fe8', '#3560bd', '#4879d6',
                '#5f7fe0', '#2f5cb8', '#4a86d8', '#3b6fd0', '#557fe2', '#3d68c8'];

  function iso(x, y, z) {
    return [(x - y) * COS30, (x + y) * SIN30 - (z || 0)];
  }
  function pt(x, y, z) {
    var p = iso(x, y, z);
    return p[0].toFixed(2) + ',' + p[1].toFixed(2);
  }
  function poly(points, attrs) {
    return '<polygon points="' + points.join(' ') + '" ' + attrs + '/>';
  }

  /* صندوق ثلاثي الأبعاد: سطح + وشّين ظاهرين */
  function box(x, y, w, d, h, z0, fillTop, fillA, fillB) {
    var zt = (z0 || 0) + h;
    var top = [pt(x, y, zt), pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x, y + d, zt)];
    var faceA = [pt(x, y + d, zt), pt(x + w, y + d, zt), pt(x + w, y + d, z0 || 0), pt(x, y + d, z0 || 0)];
    var faceB = [pt(x + w, y, zt), pt(x + w, y + d, zt), pt(x + w, y + d, z0 || 0), pt(x + w, y, z0 || 0)];
    return poly(faceB, 'fill="' + fillB + '"') +
           poly(faceA, 'fill="' + fillA + '"') +
           poly(top, 'fill="' + fillTop + '" class="desk-face-top"');
  }

  function defs() {
    return '' +
      '<defs>' +
        '<linearGradient id="floorG" x1="0" y1="0" x2="0.4" y2="1">' +
          '<stop offset="0%" stop-color="#1b3d7e"/>' +
          '<stop offset="55%" stop-color="#142e63"/>' +
          '<stop offset="100%" stop-color="#0c1f45"/>' +
        '</linearGradient>' +
        '<linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#1d3f7d"/>' +
          '<stop offset="100%" stop-color="#0f2650"/>' +
        '</linearGradient>' +
        '<linearGradient id="wallG2" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#17356b"/>' +
          '<stop offset="100%" stop-color="#0c1e42"/>' +
        '</linearGradient>' +
        '<linearGradient id="screenG" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#e6f0ff"/>' +
          '<stop offset="100%" stop-color="#8fb8ff"/>' +
        '</linearGradient>' +
        '<radialGradient id="lightG" cx="50%" cy="0%" r="80%">' +
          '<stop offset="0%" stop-color="#8fb6ff" stop-opacity=".35"/>' +
          '<stop offset="100%" stop-color="#8fb6ff" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<filter id="soft" x="-60%" y="-60%" width="220%" height="220%">' +
          '<feGaussianBlur stdDeviation="9"/>' +
        '</filter>' +
        '<filter id="glow" x="-90%" y="-90%" width="280%" height="280%">' +
          '<feGaussianBlur stdDeviation="12"/>' +
        '</filter>' +
      '</defs>';
  }

  function deskGroup(dept, px, py, index, activeId) {
    var s = [];
    var cx = px + DW / 2;
    var cy = py + DD / 2;
    var anchor = iso(cx, py - 18, 0);
    var shirt = SHIRTS[index % SHIRTS.length];

    s.push('<g class="desk' + (dept.id === activeId ? ' is-active' : '') + '" data-dept="' + dept.id +
           '" tabindex="0" role="button" aria-label="' + dept.name + '">');

    // توهج أرضي عند الاختيار
    var g = iso(cx, cy, 0);
    s.push('<ellipse class="desk-glow" cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 6).toFixed(1) +
           '" rx="128" ry="52" fill="#3d7bff" opacity="0" filter="url(#glow)"/>');

    // ظل المكتب
    s.push('<ellipse cx="' + g[0].toFixed(1) + '" cy="' + (g[1] + 10).toFixed(1) +
           '" rx="96" ry="34" fill="#030c1e" opacity=".45" filter="url(#soft)"/>');

    // الشخص: كرسي + جسم + راس (بيترسم قبل المكتب عشان المكتب يستره)
    var ax = anchor[0], ay = anchor[1];
    s.push('<ellipse cx="' + ax.toFixed(1) + '" cy="' + (ay + 2).toFixed(1) + '" rx="24" ry="9" fill="#0a1b38" opacity=".8"/>');
    s.push('<path d="M' + (ax - 15).toFixed(1) + ',' + ay.toFixed(1) + ' q0,-30 15,-30 q15,0 15,30 z" fill="' + shirt + '"/>');
    s.push('<rect x="' + (ax - 13).toFixed(1) + '" y="' + (ay - 34).toFixed(1) + '" width="26" height="26" rx="10" fill="' + shirt + '"/>');
    s.push('<circle cx="' + ax.toFixed(1) + '" cy="' + (ay - 46).toFixed(1) + '" r="10.5" fill="#f0c9a4"/>');
    s.push('<path d="M' + (ax - 10.5).toFixed(1) + ',' + (ay - 47).toFixed(1) +
           ' a10.5,10.5 0 0 1 21,0 z" fill="#1a2a4d"/>');

    // المكتب
    s.push(box(px, py, DW, DD, DH, 0, '#4278e2', '#2b56b4', '#1e4090'));

    // شاشة على المكتب
    s.push(box(px + 34, py + 30, 52, 7, 32, DH, '#c9dcff', '#7fa6e8', '#5f86cc'));
    var sc = [pt(px + 36, py + 37, DH + 30), pt(px + 84, py + 37, DH + 30),
              pt(px + 84, py + 37, DH + 8), pt(px + 36, py + 37, DH + 8)];
    s.push(poly(sc, 'fill="url(#screenG)" opacity=".92"'));

    // كوب صغير
    s.push(box(px + 104, py + 26, 14, 14, 12, DH, '#ffd88a', '#e0a94f', '#c08e3c'));

    // لوحة الاسم
    var plate = iso(cx, py + DD, 0);
    var pw = Math.max(86, dept.name.length * 7.8 + 22);
    s.push('<g class="desk-plate">');
    s.push('<rect class="desk-plate-bg" x="' + (plate[0] - pw / 2).toFixed(1) + '" y="' + (plate[1] + 12).toFixed(1) +
           '" width="' + pw.toFixed(1) + '" height="27" rx="9"/>');
    s.push('<text class="desk-plate-text" x="' + plate[0].toFixed(1) + '" y="' + (plate[1] + 30).toFixed(1) +
           '" text-anchor="middle" direction="rtl">' + dept.name + '</text>');
    s.push('</g>');

    s.push('</g>');
    return s.join('');
  }

  function plant(x, y) {
    var b = iso(x, y, 0);
    var out = '';
    out += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] + 4).toFixed(1) + '" rx="26" ry="9" fill="#030c1e" opacity=".4" filter="url(#soft)"/>';
    out += box(x, y, 26, 26, 24, 0, '#2c5aa8', '#1e3f7e', '#163266');
    out += '<ellipse cx="' + b[0].toFixed(1) + '" cy="' + (b[1] - 44).toFixed(1) + '" rx="15" ry="20" fill="#2f7d5b"/>';
    out += '<ellipse cx="' + (b[0] - 12).toFixed(1) + '" cy="' + (b[1] - 34).toFixed(1) + '" rx="11" ry="15" fill="#276b4d" transform="rotate(-22 ' + (b[0] - 12).toFixed(1) + ' ' + (b[1] - 34).toFixed(1) + ')"/>';
    out += '<ellipse cx="' + (b[0] + 12).toFixed(1) + '" cy="' + (b[1] - 36).toFixed(1) + '" rx="10" ry="14" fill="#358a64" transform="rotate(20 ' + (b[0] + 12).toFixed(1) + ' ' + (b[1] - 36).toFixed(1) + ')"/>';
    return out;
  }

  function build(container, depts, opts) {
    opts = opts || {};
    var activeId = opts.activeId || null;
    var maxPx = (COLS - 1) * SX + DW;
    var maxPy = (ROWS - 1) * SY + DD;

    var minX = iso(WALL_X, maxPy, 0)[0] - 30;
    var maxX = iso(maxPx, WALL_Y, 0)[0] + 30;
    var minY = iso(WALL_X, WALL_Y, WALL_H)[1] - 30;
    var maxY = iso(maxPx, maxPy, 0)[1] + 66;

    var svg = [];
    svg.push('<svg viewBox="' + minX.toFixed(0) + ' ' + minY.toFixed(0) + ' ' +
             (maxX - minX).toFixed(0) + ' ' + (maxY - minY).toFixed(0) +
             '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">');
    svg.push(defs());

    // الأرضية
    var floor = [pt(WALL_X, WALL_Y, 0), pt(maxPx + 40, WALL_Y, 0),
                 pt(maxPx + 40, maxPy + 40, 0), pt(WALL_X, maxPy + 40, 0)];
    svg.push(poly(floor, 'fill="url(#floorG)"'));

    // خطوط شبكة خفيفة على الأرض
    var grid = [];
    for (var gx = 0; gx <= maxPx + 40; gx += 70) {
      grid.push('<line x1="' + iso(gx, WALL_Y, 0)[0].toFixed(1) + '" y1="' + iso(gx, WALL_Y, 0)[1].toFixed(1) +
                '" x2="' + iso(gx, maxPy + 40, 0)[0].toFixed(1) + '" y2="' + iso(gx, maxPy + 40, 0)[1].toFixed(1) +
                '" stroke="#9dc0ff" stroke-opacity=".07" stroke-width="1"/>');
    }
    for (var gy = 0; gy <= maxPy + 40; gy += 70) {
      grid.push('<line x1="' + iso(WALL_X, gy, 0)[0].toFixed(1) + '" y1="' + iso(WALL_X, gy, 0)[1].toFixed(1) +
                '" x2="' + iso(maxPx + 40, gy, 0)[0].toFixed(1) + '" y2="' + iso(maxPx + 40, gy, 0)[1].toFixed(1) +
                '" stroke="#9dc0ff" stroke-opacity=".07" stroke-width="1"/>');
    }
    svg.push('<g>' + grid.join('') + '</g>');

    // الحيطة اليمين (على محور y)
    var wallA = [pt(WALL_X, WALL_Y, 0), pt(WALL_X, maxPy + 40, 0),
                 pt(WALL_X, maxPy + 40, WALL_H), pt(WALL_X, WALL_Y, WALL_H)];
    svg.push(poly(wallA, 'fill="url(#wallG2)"'));
    // الحيطة الشمال (على محور x)
    var wallB = [pt(WALL_X, WALL_Y, 0), pt(maxPx + 40, WALL_Y, 0),
                 pt(maxPx + 40, WALL_Y, WALL_H), pt(WALL_X, WALL_Y, WALL_H)];
    svg.push(poly(wallB, 'fill="url(#wallG)"'));

    // نور على الحيطان
    svg.push('<ellipse cx="' + iso(maxPx / 2, WALL_Y, WALL_H)[0].toFixed(0) + '" cy="' +
             iso(maxPx / 2, WALL_Y, WALL_H)[1].toFixed(0) + '" rx="330" ry="150" fill="url(#lightG)"/>');

    // شباك على الحيطة الشمالية
    (function () {
      var x0 = 60, x1 = 250, z0 = 92, z1 = 172;
      var w = [pt(x0, WALL_Y, z0), pt(x1, WALL_Y, z0), pt(x1, WALL_Y, z1), pt(x0, WALL_Y, z1)];
      svg.push(poly(w, 'fill="#0a1c3c" stroke="#5f8ed8" stroke-opacity=".55" stroke-width="2"'));
      var inner = [pt(x0 + 8, WALL_Y, z0 + 8), pt(x1 - 8, WALL_Y, z0 + 8),
                   pt(x1 - 8, WALL_Y, z1 - 8), pt(x0 + 8, WALL_Y, z1 - 8)];
      svg.push(poly(inner, 'fill="#123a72" opacity=".9"'));
      svg.push('<line x1="' + iso((x0 + x1) / 2, WALL_Y, z0)[0].toFixed(1) + '" y1="' + iso((x0 + x1) / 2, WALL_Y, z0)[1].toFixed(1) +
               '" x2="' + iso((x0 + x1) / 2, WALL_Y, z1)[0].toFixed(1) + '" y2="' + iso((x0 + x1) / 2, WALL_Y, z1)[1].toFixed(1) +
               '" stroke="#5f8ed8" stroke-opacity=".5" stroke-width="2"/>');
    })();

    // لوحة اسم المكتب على الحيطة
    (function () {
      var anchor = iso(430, WALL_Y, 150);
      svg.push('<g transform="matrix(' + COS30.toFixed(4) + ',' + SIN30.toFixed(4) + ',0,-1,' +
               anchor[0].toFixed(1) + ',' + anchor[1].toFixed(1) + ')">' +
               '<text x="0" y="0" text-anchor="middle" direction="rtl" fill="#cfe0ff" fill-opacity=".9" ' +
               'font-family="Cairo, system-ui, sans-serif" font-size="30" font-weight="800">مكتب إبداع</text>' +
               '<text x="0" y="26" text-anchor="middle" direction="rtl" fill="#8fb0e8" fill-opacity=".8" ' +
               'font-family="Cairo, system-ui, sans-serif" font-size="15" font-weight="600">أكاديمية إبداع — أسيوط</text>' +
               '</g>');
    })();

    // ترتيب الرسم من الأبعد للأقرب
    var order = [];
    for (var i = 0; i < depts.length && i < COLS * ROWS; i++) {
      var col = i % COLS, row = Math.floor(i / COLS);
      order.push({ dept: depts[i], px: col * SX, py: row * SY, i: i });
    }
    order.sort(function (a, b) { return (a.px + a.py) - (b.px + b.py); });

    order.forEach(function (d) {
      svg.push(deskGroup(d.dept, d.px, d.py, d.i, activeId));
    });

    svg.push(plant(-70, maxPy - 10));
    svg.push(plant(maxPx + 10, -70));

    svg.push('</svg>');

    container.innerHTML = svg.join('');

    // تفعيل الاختيار
    Array.prototype.forEach.call(container.querySelectorAll('.desk'), function (el) {
      function choose() {
        if (opts.onSelect) opts.onSelect(el.getAttribute('data-dept'));
      }
      el.addEventListener('click', choose);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
      });
    });
  }

  window.OfficeScene = { build: build };
})();
