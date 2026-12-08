/* ==========================================================================
   مكتب إبداع — واجهة التطبيق
   ========================================================================== */
(function () {
  'use strict';

  var O = window.Office;
  var S = O.load();

  var currentDept = null;
  var currentTab = 'chat';
  var editingId = null;
  var searchTerm = '';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* --------------------------------------------------------------- التوست */
  function toast(msg, kind) {
    var host = $('toasts');
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = '.25s';
      setTimeout(function () { el.remove(); }, 260);
    }, 2600);
  }

  /* ---------------------------------------------------------------- الساعة */
  function tickClock() {
    var d = new Date();
    var h = d.getHours();
    var m = String(d.getMinutes()).padStart(2, '0');
    var ampm = h < 12 ? 'ص' : 'م';
    var h12 = h % 12 || 12;
    $('clockTime').textContent = h12 + ':' + m + ' ' + ampm;
    $('clockDate').textContent = O.AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + O.AR_MONTHS[d.getMonth()];
  }

  /* --------------------------------------------------------------- الثيم */
  function applyTheme() {
    document.body.classList.toggle('light', S.ui.theme === 'light');
  }

  /* -------------------------------------------------------------- السايدبار */
  function renderSidebar() {
    var html = O.DEPTS.map(function (d) {
      var n = d.kind === 'records' ? O.rows(d.id).length : '';
      var badge = n === '' ? '' :
        '<span class="side-badge' + (n ? '' : ' zero') + '">' + n + '</span>';
      return '<button class="side-item' + (currentDept === d.id ? ' active' : '') +
        '" type="button" role="tab" data-dept="' + d.id + '">' +
        '<span class="side-icon">' + O.icon(d.icon) + '</span>' +
        '<span class="side-name">' + esc(d.name) + '</span>' + badge + '</button>';
    }).join('');
    $('sideList').innerHTML = html;
    $('sideCount').textContent = O.DEPTS.length;
    Array.prototype.forEach.call($('sideList').querySelectorAll('.side-item'), function (b) {
      b.addEventListener('click', function () { openDept(b.getAttribute('data-dept')); });
    });
  }

  /* --------------------------------------------------------------- المكتب */
  function renderScene() {
    OfficeScene.build($('scene'), O.DEPTS, {
      activeId: currentDept,
      onSelect: function (id) { openDept(id); }
    });
  }

  function renderBottomBar() {
    var items = [
      { label: 'دردشة مع فريق العمل', icon: 'chat', dept: 'manager', primary: true },
      { label: 'المهام', icon: 'check', dept: 'tasks' },
      { label: 'الفريق', icon: 'team', dept: 'staff' },
      { label: 'التقارير', icon: 'chart', dept: 'reports' }
    ];
    $('bottombar').innerHTML = items.map(function (it) {
      return '<button class="bar-btn' + (it.primary ? ' primary' : '') + '" type="button" data-dept="' +
        it.dept + '">' + O.icon(it.icon) + '<span>' + it.label + '</span></button>';
    }).join('');
    Array.prototype.forEach.call($('bottombar').querySelectorAll('.bar-btn'), function (b) {
      b.addEventListener('click', function () { openDept(b.getAttribute('data-dept')); });
    });
  }

  /* ---------------------------------------------------------------- البانل */
  function openDept(id) {
    currentDept = id;
    currentTab = 'chat';
    editingId = null;
    searchTerm = '';
    renderSidebar();
    renderScene();
    showPanel();
  }

  function closePanel() {
    $('overlay').hidden = true;
    currentDept = null;
    editingId = null;
    renderSidebar();
    renderScene();
  }

  function tabsFor(dept) {
    var t = [{ id: 'chat', label: 'المساعد' }];
    if (dept.kind === 'records') t.push({ id: 'records', label: 'السجلات' });
    if (dept.kind === 'report') t.push({ id: 'report', label: 'التقرير' });
    if (dept.kind === 'overview') t.push({ id: 'overview', label: 'نظرة عامة' });
    return t;
  }

  function showPanel() {
    var dept = O.DEPT_BY_ID[currentDept];
    if (!dept) return;
    var tabs = tabsFor(dept);
    $('panel').innerHTML =
      '<div class="panel-head">' +
        '<div class="panel-ico">' + O.icon(dept.icon) + '</div>' +
        '<div class="panel-titles">' +
          '<div class="panel-title" id="panelTitle">' + esc(dept.name) + '</div>' +
          '<div class="panel-sub">' + esc(dept.tagline) + '</div>' +
        '</div>' +
        '<button class="panel-close" id="panelClose" type="button" aria-label="إغلاق">' + O.icon('close') + '</button>' +
      '</div>' +
      '<div class="tabs">' + tabs.map(function (t) {
        return '<button class="tab' + (currentTab === t.id ? ' active' : '') + '" type="button" data-tab="' +
          t.id + '">' + t.label + '</button>';
      }).join('') + '</div>' +
      '<div class="panel-body" id="panelBody"></div>';

    $('overlay').hidden = false;
    $('panelClose').addEventListener('click', closePanel);
    Array.prototype.forEach.call($('panel').querySelectorAll('.tab'), function (b) {
      b.addEventListener('click', function () {
        currentTab = b.getAttribute('data-tab');
        showPanel();
      });
    });
    renderBody();
  }

  function renderBody() {
    var dept = O.DEPT_BY_ID[currentDept];
    var body = $('panelBody');
    if (!dept || !body) return;
    if (currentTab === 'chat') Chat.mount(body, dept);
    else if (currentTab === 'records') renderRecords(body, dept);
    else if (currentTab === 'report') renderReport(body);
    else renderOverview(body);
  }

  /* --------------------------------------------------------------- السجلات */
  var PILL = {
    'حضر': 'good', 'اتسلم': 'good', 'خلصت': 'good', 'سليم': 'good', 'إيراد': 'good',
    'غاب': 'bad', 'تالف': 'bad',
    'متأخر': 'warn', 'محتاج صيانة': 'warn', 'عاجل': 'warn', 'مطلوب': 'warn', 'مخطط': 'warn'
  };
  var MONEY_KEYS = { amount: 1, fee: 1, salary: 1, budget: 1 };

  function cellHTML(f, r) {
    var v = r[f.key];
    if (f.type === 'bool') {
      return '<span class="pill ' + (v ? 'good' : 'bad') + '">' + (v ? 'أيوه' : 'لأ') + '</span>';
    }
    if (f.type === 'select') {
      return '<span class="pill ' + (PILL[v] || '') + '">' + esc(v || '—') + '</span>';
    }
    if (f.type === 'date') return esc(O.dateLabel(v));
    if (f.type === 'number') {
      if (v === '' || v === undefined || v === null) return '<span class="muted">—</span>';
      return '<span class="num">' + (MONEY_KEYS[f.key] ? O.money(v) : O.num(v)) + '</span>';
    }
    return esc(v || '<span class="muted">—</span>');
  }

  function filteredRows(dept) {
    var rs = O.rows(dept.id);
    if (!searchTerm) return rs;
    var q = searchTerm.trim().toLowerCase();
    return rs.filter(function (r) {
      return dept.fields.some(function (f) {
        return String(r[f.key] == null ? '' : r[f.key]).toLowerCase().indexOf(q) !== -1;
      });
    });
  }

  function renderRecords(body, dept) {
    var rs = filteredRows(dept);
    var formOpen = editingId !== null || body.dataset.formOpen === '1';

    var formFields = dept.fields.map(function (f) {
      var editing = editingId ? O.rows(dept.id).filter(function (r) { return r.id === editingId; })[0] : null;
      var val = editing ? (editing[f.key] == null ? '' : editing[f.key]) : '';
      if (f.type === 'select') {
        return '<div class="field"><label>' + esc(f.label) + '</label><select data-k="' + f.key + '">' +
          f.options.map(function (o) {
            return '<option value="' + esc(o) + '"' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>';
          }).join('') + '</select></div>';
      }
      if (f.type === 'bool') {
        return '<div class="field"><label>' + esc(f.label) + '</label><select data-k="' + f.key + '">' +
          '<option value="1"' + (val === true ? ' selected' : '') + '>أيوه</option>' +
          '<option value="0"' + (val === false || val === '' ? ' selected' : '') + '>لأ</option></select></div>';
      }
      var type = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text');
      return '<div class="field"><label>' + esc(f.label) + '</label><input data-k="' + f.key +
        '" type="' + type + '" value="' + esc(val) + '"></div>';
    }).join('');

    var rowsHTML = rs.map(function (r) {
      return '<tr>' + dept.fields.map(function (f) {
        return '<td>' + cellHTML(f, r) + '</td>';
      }).join('') +
        '<td><div class="row-actions">' +
          '<button class="mini-btn" type="button" data-edit="' + r.id + '" title="تعديل">' + O.icon('edit') + '</button>' +
          '<button class="mini-btn del" type="button" data-del="' + r.id + '" title="حذف">' + O.icon('trash') + '</button>' +
        '</div></td></tr>';
    }).join('');

    body.innerHTML =
      '<div class="records">' +
        '<div class="rec-toolbar">' +
          '<input class="rec-search" id="recSearch" type="search" placeholder="دور في ' + esc(dept.name) + '..." value="' + esc(searchTerm) + '">' +
          '<button class="btn primary" id="btnAdd" type="button">' + O.icon('plus') + 'إضافة</button>' +
          '<button class="btn ghost" id="btnCsv" type="button">' + O.icon('download') + 'CSV</button>' +
          '<span class="muted">' + rs.length + ' سجل</span>' +
        '</div>' +
        '<div class="form-grid" id="formGrid"' + (formOpen ? '' : ' hidden') + '>' +
          formFields +
          '<div class="form-actions">' +
            '<button class="btn primary" id="btnSave" type="button">حفظ</button>' +
            '<button class="btn ghost" id="btnCancel" type="button">إلغاء</button>' +
          '</div>' +
        '</div>' +
        '<div class="table-wrap">' +
          (rs.length ?
            '<table><thead><tr>' + dept.fields.map(function (f) {
              return '<th>' + esc(f.label) + '</th>';
            }).join('') + '<th>إجراءات</th></tr></thead><tbody>' + rowsHTML + '</tbody></table>'
            :
            '<div class="empty">' + O.icon('box') +
              '<h3>لسه مفيش سجلات في ' + esc(dept.name) + '</h3>' +
              '<p>اضغط «إضافة» وسجّل أول واحد. كل اللي تكتبه بيتخزن على جهازك وبيفضل موجود بعد ما تقفل الصفحة.</p>' +
            '</div>') +
        '</div>' +
      '</div>';

    body.dataset.formOpen = formOpen ? '1' : '0';

    var grid = body.querySelector('#formGrid');
    body.querySelector('#btnAdd').addEventListener('click', function () {
      editingId = null;
      body.dataset.formOpen = '1';
      renderRecords(body, dept);
    });
    body.querySelector('#btnCancel').addEventListener('click', function () {
      editingId = null;
      body.dataset.formOpen = '0';
      renderRecords(body, dept);
    });
    body.querySelector('#btnSave').addEventListener('click', function () {
      var rec = {};
      Array.prototype.forEach.call(grid.querySelectorAll('[data-k]'), function (el) {
        var k = el.getAttribute('data-k');
        var f = dept.fields.filter(function (x) { return x.key === k; })[0];
        var v = el.value;
        if (f.type === 'bool') v = v === '1';
        else if (f.type === 'number') v = v === '' ? '' : Number(v);
        rec[k] = v;
      });
      var first = dept.fields[0];
      if (first && String(rec[first.key] || '').trim() === '') {
        toast('اكتب ' + first.label + ' الأول', 'bad');
        return;
      }
      if (editingId) {
        var list = O.rows(dept.id);
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === editingId) { rec.id = editingId; list[i] = rec; break; }
        }
        toast('تم تعديل السجل', 'good');
      } else {
        rec.id = O.uid();
        rec.created = Date.now();
        O.rows(dept.id).push(rec);
        toast('تمت الإضافة', 'good');
      }
      O.save();
      editingId = null;
      body.dataset.formOpen = '0';
      renderRecords(body, dept);
      renderSidebar();
    });

    var search = body.querySelector('#recSearch');
    search.addEventListener('input', function () {
      searchTerm = search.value;
      var pos = search.selectionStart;
      renderRecords(body, dept);
      var s2 = body.querySelector('#recSearch');
      s2.focus();
      s2.setSelectionRange(pos, pos);
    });

    body.querySelector('#btnCsv').addEventListener('click', function () {
      downloadCSV(dept, rs);
    });

    Array.prototype.forEach.call(body.querySelectorAll('[data-edit]'), function (b) {
      b.addEventListener('click', function () {
        editingId = b.getAttribute('data-edit');
        body.dataset.formOpen = '1';
        renderRecords(body, dept);
      });
    });
    Array.prototype.forEach.call(body.querySelectorAll('[data-del]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-del');
        var list = O.rows(dept.id);
        for (var i = 0; i < list.length; i++) {
          if (list[i].id === id) {
            if (!window.confirm('تحذف السجل ده؟')) return;
            list.splice(i, 1);
            break;
          }
        }
        O.save();
        renderRecords(body, dept);
        renderSidebar();
        toast('تم الحذف');
      });
    });
  }

  function downloadCSV(dept, rs) {
    var head = dept.fields.map(function (f) { return f.label; }).join(',');
    var lines = rs.map(function (r) {
      return dept.fields.map(function (f) {
        var v = r[f.key];
        if (f.type === 'bool') v = v ? 'أيوه' : 'لأ';
        return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      }).join(',');
    });
    var csv = '\ufeff' + head + '\n' + lines.join('\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = dept.name + '.csv';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    toast('تم تنزيل الملف', 'good');
  }

  /* --------------------------------------------------------------- التقارير */
  function renderReport(body) {
    var k = O.kpis();
    var cash = O.rows('cash');
    var byMonth = {};
    cash.forEach(function (r) {
      var mk = O.monthKey(r.date);
      if (!mk) return;
      byMonth[mk] = byMonth[mk] || { inc: 0, exp: 0 };
      if (r.kind === 'مصروف') byMonth[mk].exp += Number(r.amount) || 0;
      else byMonth[mk].inc += Number(r.amount) || 0;
    });
    var months = Object.keys(byMonth).sort().slice(-6);
    var maxV = 1;
    months.forEach(function (m) {
      maxV = Math.max(maxV, byMonth[m].inc, byMonth[m].exp);
    });
    var barsHTML = months.length ? months.map(function (m) {
      var d = byMonth[m];
      var parts = m.split('-');
      var label = O.AR_MONTHS[(+parts[1] || 1) - 1];
      return '<div class="bar-row"><span>' + label + '</span>' +
        '<div class="bar-track" style="height:16px;display:flex;flex-direction:column;justify-content:center;gap:2px;background:transparent">' +
          '<div class="bar-fill" style="width:' + Math.max(2, d.inc / maxV * 100) + '%"></div>' +
          '<div class="bar-fill exp" style="width:' + Math.max(2, d.exp / maxV * 100) + '%"></div>' +
        '</div>' +
        '<span class="bar-val">' + O.money(d.inc) + '</span></div>';
    }).join('') : '<div class="muted">مفيش حركات مالية مسجلة لسه.</div>';

    var lateTasks = O.rows('tasks').filter(function (r) { return !r.done && r.due && r.due < O.today(); });
    var unpaid = O.rows('students').filter(function (r) { return !r.paid; });
    var broken = O.rows('stores').filter(function (r) { return r.condition === 'تالف' || r.condition === 'محتاج صيانة'; });

    body.innerHTML =
      '<div class="report">' +
        '<div class="kpi-grid">' +
          kpi('رصيد الخزنة', O.money(k.balance), 'إيراد ' + O.money(k.income) + ' — مصروف ' + O.money(k.expense)) +
          kpi('الطلبة', O.num(k.students), k.unpaidStudents + ' لسه مدفعوش') +
          kpi('متأخرات الطلبة', O.money(k.due), 'المطلوب تحصيله') +
          kpi('مهام مفتوحة', O.num(k.openTasks), k.lateTasks + ' متأخرة') +
          kpi('رواتب لسه', O.money(k.payrollDue), 'مستحقة للموظفين') +
          kpi('فعاليات جارية', O.num(k.events), 'مخططة أو شغالة') +
        '</div>' +
        '<div class="section-title">الإيراد والمصروف — آخر ٦ شهور</div>' +
        '<div class="bars">' + barsHTML + '</div>' +
        '<div class="muted">الشريط الأزرق = إيراد، الأحمر = مصروف.</div>' +
        '<div class="section-title">محتاج انتباهك</div>' +
        '<div class="mini-list">' +
          (lateTasks.length ? lateTasks.slice(0, 5).map(function (r) {
            return '<div class="mini-item"><span>' + esc(r.title) + '</span><span class="pill warn">متأخرة ' +
              esc(O.dateLabel(r.due)) + '</span></div>';
          }).join('') : '<div class="mini-item"><span>مفيش مهام متأخرة</span><span class="pill good">تمام</span></div>') +
          (unpaid.length ? '<div class="mini-item"><span>طلبة عليهم فلوس</span><b>' + unpaid.length + ' طالب — ' + O.money(k.due) + '</b></div>' : '') +
          (broken.length ? '<div class="mini-item"><span>معدات محتاجة صيانة</span><b>' + broken.length + ' صنف</b></div>' : '') +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">' +
          '<button class="btn" id="btnPrint" type="button">' + O.icon('print') + 'طباعة / حفظ PDF</button>' +
          '<button class="btn ghost" id="btnAskReports" type="button">' + O.icon('sparkle') + 'اسأل مساعد التقارير</button>' +
        '</div>' +
      '</div>';

    body.querySelector('#btnPrint').addEventListener('click', function () { window.print(); });
    body.querySelector('#btnAskReports').addEventListener('click', function () {
      currentTab = 'chat';
      showPanel();
    });
  }

  function kpi(label, value, foot) {
    return '<div class="kpi"><div class="kpi-label">' + esc(label) + '</div>' +
      '<div class="kpi-value">' + value + '</div>' +
      '<div class="kpi-foot">' + esc(foot || '') + '</div></div>';
  }

  /* ------------------------------------------------------------ نظرة عامة */
  function renderOverview(body) {
    var k = O.kpis();
    var late = O.rows('tasks').filter(function (r) { return !r.done && r.due && r.due < O.today(); });
    var todayTasks = O.rows('tasks').filter(function (r) { return !r.done && r.due === O.today(); });
    var events = O.rows('campaigns').filter(function (r) { return r.status !== 'خلصت'; });

    body.innerHTML =
      '<div class="report">' +
        '<div class="kpi-grid">' +
          kpi('رصيد الخزنة', O.money(k.balance), '') +
          kpi('طلبة', O.num(k.students), k.unpaidStudents + ' عليهم فلوس') +
          kpi('مهام النهاردة', O.num(todayTasks.length), 'و' + late.length + ' متأخرة') +
          kpi('فعاليات جاية', O.num(events.length), '') +
        '</div>' +
        '<div class="section-title">أولوية النهاردة</div>' +
        '<div class="mini-list">' +
          (late.length ? late.slice(0, 4).map(function (r) {
            return '<div class="mini-item"><span>' + esc(r.title) + '</span><span class="pill bad">متأخرة</span></div>';
          }).join('') : '<div class="mini-item"><span>مفيش حاجة متأخرة</span><span class="pill good">تمام</span></div>') +
          (todayTasks.length ? todayTasks.slice(0, 4).map(function (r) {
            return '<div class="mini-item"><span>' + esc(r.title) + '</span><span class="pill warn">النهاردة</span></div>';
          }).join('') : '') +
          (events.length ? events.slice(0, 3).map(function (r) {
            return '<div class="mini-item"><span>' + esc(r.name) + '</span><span class="pill">' +
              esc(O.dateLabel(r.date)) + '</span></div>';
          }).join('') : '') +
        '</div>' +
        '<div class="muted">كل قسم في المكتب عنده مساعد. افتح أي مكتب من الشاشة أو من القايمة على اليمين.</div>' +
      '</div>';
  }

  /* ----------------------------------------------------------- لوحة البيانات */
  function openDataPanel() {
    var counts = O.DEPTS.filter(function (d) { return d.kind === 'records'; }).map(function (d) {
      return '<div class="mini-item"><span>' + esc(d.name) + '</span><b>' + O.rows(d.id).length + '</b></div>';
    }).join('');

    $('dataPanel').innerHTML =
      '<div class="panel-head">' +
        '<div class="panel-ico">' + O.icon('download') + '</div>' +
        '<div class="panel-titles"><div class="panel-title">بياناتك</div>' +
        '<div class="panel-sub">كل حاجة متخزنة على الجهاز ده بس — مفيش سيرفر بياخد بياناتك</div></div>' +
        '<button class="panel-close" id="dataClose" type="button" aria-label="إغلاق">' + O.icon('close') + '</button>' +
      '</div>' +
      '<div class="report" style="gap:12px">' +
        '<div class="mini-list">' + counts + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn primary" id="btnBackup" type="button">' + O.icon('download') + 'نسخة احتياطية</button>' +
          '<button class="btn" id="btnRestore" type="button">' + O.icon('upload') + 'استرجاع نسخة</button>' +
          '<button class="btn ghost" id="btnDemo" type="button">' + O.icon('sparkle') + 'بيانات تجريبية</button>' +
          '<button class="btn ghost" id="btnWipe" type="button">' + O.icon('trash') + 'مسح الكل</button>' +
        '</div>' +
        '<input type="file" id="restoreFile" accept="application/json" hidden>' +
        '<div class="muted">النسخة الاحتياطية ملف JSON فيه كل السجلات. خزّنه على جهازك، ولو غيّرت اللابتوب ارجعه من هنا.</div>' +
      '</div>';

    $('dataOverlay').hidden = false;
    $('dataClose').addEventListener('click', function () { $('dataOverlay').hidden = true; });

    $('btnBackup').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ibdaa-office-backup-' + O.today() + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
      toast('تم تنزيل النسخة', 'good');
    });

    $('btnRestore').addEventListener('click', function () { $('restoreFile').click(); });
    $('restoreFile').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var parsed = JSON.parse(fr.result);
          if (!parsed || !parsed.data) throw new Error('bad');
          S.data = Object.assign(O.blank().data, parsed.data);
          S.chats = parsed.chats || {};
          O.save();
          toast('تم استرجاع النسخة', 'good');
          $('dataOverlay').hidden = true;
          renderSidebar();
          if (currentDept) showPanel();
        } catch (err) {
          toast('الملف مش نسخة صحيحة', 'bad');
        }
      };
      fr.readAsText(f);
    });

    $('btnDemo').addEventListener('click', function () {
      seedDemo();
      toast('تمت إضافة بيانات تجريبية', 'good');
      $('dataOverlay').hidden = true;
      renderSidebar();
      if (currentDept) showPanel();
    });

    $('btnWipe').addEventListener('click', function () {
      if (!window.confirm('هتمسح كل السجلات نهائي. متأكد؟')) return;
      S.data = O.blank().data;
      S.chats = {};
      O.save();
      $('dataOverlay').hidden = true;
      renderSidebar();
      if (currentDept) showPanel();
      toast('تم مسح كل البيانات');
    });
  }

  function seedDemo() {
    function add(dept, obj) {
      obj.id = O.uid();
      obj.demo = true;
      O.rows(dept).push(obj);
    }
    var t = O.today();
    var m = t.slice(0, 7);

    add('students', { name: 'أحمد سيد', group: 'مجموعة أ', phone: '0100 111 2233', fee: 450, paid: true });
    add('students', { name: 'مريم حسن', group: 'مجموعة أ', phone: '0111 222 3344', fee: 450, paid: true });
    add('students', { name: 'يوسف عماد', group: 'مجموعة ب', phone: '0122 333 4455', fee: 400, paid: false });
    add('students', { name: 'سلمى محمود', group: 'مجموعة ب', phone: '0106 444 5566', fee: 400, paid: true });
    add('students', { name: 'كريم عبد الله', group: 'مجموعة ج', phone: '0128 555 6677', fee: 500, paid: false });
    add('students', { name: 'نور الدين', group: 'مجموعة ج', phone: '0114 666 7788', fee: 500, paid: true });

    add('cash', { date: t, kind: 'إيراد', amount: 1350, category: 'اشتراكات طلبة', note: 'تحصيل الأسبوع' });
    add('cash', { date: t, kind: 'مصروف', amount: 320, category: 'طباعة', note: 'بوسترات فعالية' });
    add('cash', { date: m + '-01', kind: 'مصروف', amount: 1500, category: 'إيجار', note: 'إيجار القاعة' });
    add('cash', { date: m + '-03', kind: 'إيراد', amount: 2200, category: 'اشتراكات طلبة', note: '' });

    add('tasks', { title: 'تصميم بوسترات فعالية المولد', due: t, priority: 'عاجل', done: false });
    add('tasks', { title: 'تسليم كشف حضور الشهر', due: t, priority: 'مهم', done: false });
    add('tasks', { title: 'مراجعة اشتراكات المتأخرين', due: m + '-05', priority: 'مهم', done: false });
    add('tasks', { title: 'تحديث ملف Excel للطلبة', due: m + '-02', priority: 'عادي', done: true });

    add('staff', { name: 'محمد عبد الرحمن', role: 'مشرف طلبة', phone: '0100 900 1122', salary: 3500 });
    add('staff', { name: 'هبة إبراهيم', role: 'خدمة عملاء', phone: '0112 800 3344', salary: 3000 });
    add('staff', { name: 'عبده مكي', role: 'تصميم ومحتوى', phone: '0100 108 1015', salary: 0 });

    add('stores', { item: 'كشافات إضاءة', qty: 6, condition: 'سليم', place: 'مخزن القاعة' });
    add('stores', { item: 'سماعات', qty: 2, condition: 'محتاج صيانة', place: 'مكتب الإدارة' });
    add('stores', { item: 'كابلات HDMI', qty: 4, condition: 'سليم', place: 'مخزن القاعة' });
    add('stores', { item: 'بروجيكتور', qty: 1, condition: 'سليم', place: 'قاعة المحاضرات' });

    add('campaigns', { name: 'حفل تكريم الطلبة', date: m + '-20', budget: 4000, status: 'جاري' });
    add('campaigns', { name: 'حملة تسجيل الترم الجديد', date: m + '-25', budget: 1500, status: 'مخطط' });

    add('goals', { title: 'الوصول لـ 100 طالب', target: 100, current: 62, due: m + '-28' });
    add('goals', { title: 'تحصيل المتأخرات', target: 5000, current: 3200, due: m + '-28' });

    add('payroll', { name: 'محمد عبد الرحمن', month: m, amount: 3500, paid: true });
    add('payroll', { name: 'هبة إبراهيم', month: m, amount: 3000, paid: false });

    add('attendance', { name: 'محمد عبد الرحمن', date: t, status: 'حضر' });
    add('attendance', { name: 'هبة إبراهيم', date: t, status: 'متأخر' });

    add('purchases', { item: 'ورق طباعة A4', vendor: 'مكتبة النور', amount: 250, status: 'اتطلب' });
    add('purchases', { item: 'أحبار طابعة', vendor: 'مكتبة النور', amount: 600, status: 'مطلوب' });

    O.save();
  }

  /* ------------------------------------------------------------------ بدء */
  function init() {
    applyTheme();
    tickClock();
    setInterval(tickClock, 20000);
    renderSidebar();
    renderScene();
    renderBottomBar();

    $('btnTheme').addEventListener('click', function () {
      S.ui.theme = S.ui.theme === 'light' ? 'dark' : 'light';
      applyTheme();
      O.save();
    });
    $('btnData').addEventListener('click', openDataPanel);
    $('btnTeamChat').addEventListener('click', function () { openDept('manager'); });

    $('overlay').addEventListener('click', function (e) {
      if (e.target === $('overlay')) closePanel();
    });
    $('dataOverlay').addEventListener('click', function (e) {
      if (e.target === $('dataOverlay')) $('dataOverlay').hidden = true;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (!$('dataOverlay').hidden) { $('dataOverlay').hidden = true; return; }
        if (!$('overlay').hidden) closePanel();
      }
    });
    window.addEventListener('online', function () {
      if (currentDept && currentTab === 'chat') Chat.mount($('panelBody'), O.DEPT_BY_ID[currentDept]);
    });
    window.addEventListener('offline', function () {
      if (currentDept && currentTab === 'chat') Chat.mount($('panelBody'), O.DEPT_BY_ID[currentDept]);
    });

    if (!localStorage.getItem('ibdaa_seen')) {
      try { localStorage.setItem('ibdaa_seen', '1'); } catch (e) {}
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
