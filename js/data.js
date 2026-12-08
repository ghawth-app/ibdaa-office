/* ==========================================================================
   مكتب إبداع — البيانات والأقسام والتخزين المحلي
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ أيقونات */
  var PATHS = {
    crown: '<path d="M3 17l1.8-9 4.4 4L12 6l2.8 6 4.4-4L21 17z"/><path d="M3 20h18"/>',
    wallet: '<rect x="2.5" y="6" width="19" height="13" rx="3"/><path d="M2.5 10h19"/><circle cx="17" cy="14.5" r="1.4"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7" y="12" width="3.2" height="5" rx="1"/><rect x="12.4" y="8" width="3.2" height="9" rx="1"/><rect x="17.8" y="10" width="3.2" height="7" rx="1"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.4c2.6.2 4.5 2 4.5 4.6"/>',
    cart: '<circle cx="9.5" cy="19" r="1.4"/><circle cx="17.5" cy="19" r="1.4"/><path d="M2.5 4h2.2l2.4 10.2h11.2l2.2-7.4H6"/>',
    box: '<path d="M12 3l8 4.2v9.6L12 21l-8-4.2V7.2z"/><path d="M4 7.2l8 4.3 8-4.3M12 11.5V21"/>',
    badge: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16.4c.5-1.6 1.7-2.4 3-2.4s2.5.8 3 2.4"/><path d="M14.5 10h4M14.5 13.5h3"/>',
    coins: '<ellipse cx="9" cy="7" rx="5.5" ry="2.6"/><path d="M3.5 7v4c0 1.4 2.5 2.6 5.5 2.6s5.5-1.2 5.5-2.6V7"/><ellipse cx="15.5" cy="15" rx="5" ry="2.4"/><path d="M10.5 15v3c0 1.3 2.2 2.4 5 2.4s5-1.1 5-2.4v-3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    megaphone: '<path d="M4 10.5v3l10 5V5.5z"/><path d="M14 8.2c2.6.4 4.5 1.9 4.5 3.8s-1.9 3.4-4.5 3.8"/><path d="M7 13.6V19"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9.6 9.6 0 0 1-2.8-.4L4 21l1.5-4.2A8.2 8.2 0 0 1 3 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z"/>',
    send: '<path d="M4 12l16-8-6 16-2.6-6.4z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M14.5 5.5l4 4"/>',
    trash: '<path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l1 13h9l1-13"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    download: '<path d="M12 4v11M7.5 11L12 15.5 16.5 11"/><path d="M4.5 20h15"/>',
    upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5"/><path d="M4.5 20h15"/>',
    print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 16h10v4H7z"/>',
    team: '<circle cx="12" cy="7" r="3"/><path d="M6 20c0-3.4 2.7-6 6-6s6 2.6 6 6"/>',
    clock2: '<path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="8.5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 6.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h.5"/>'
  };

  function icon(name, cls) {
    var p = PATHS[name] || PATHS.sparkle;
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  /* -------------------------------------------------------------- الأقسام */
  var DEPTS = [
    {
      id: 'manager', name: 'المدير العام', icon: 'crown', kind: 'overview',
      tagline: 'كل حاجة في المكتب من فوق',
      role: 'أنت المدير العام لمكتب «إبداع» التابع لأكاديمية إبداع في أسيوط. بتراجع الصورة الكبيرة وتوزّع الشغل.',
      questions: ['إيه أهم حاجة أعملها النهاردة؟', 'إيه اللي متأخر في المكتب؟', 'إزاي أقسم شغلي الأسبوع ده؟']
    },
    {
      id: 'cash', name: 'الخزنة', icon: 'wallet', kind: 'records',
      tagline: 'الإيرادات والمصروفات والرصيد',
      role: 'أنت مساعد الخزنة. بتحسب الإيراد والمصروف والرصيد، وبتنبّه لو فيه فلوس ناقصة أو مصروف زيادة.',
      fields: [
        { key: 'date', label: 'التاريخ', type: 'date' },
        { key: 'kind', label: 'النوع', type: 'select', options: ['إيراد', 'مصروف'] },
        { key: 'amount', label: 'المبلغ', type: 'number' },
        { key: 'category', label: 'البند', type: 'text' },
        { key: 'note', label: 'ملاحظة', type: 'text' }
      ],
      questions: ['إيه رصيد الخزنة؟', 'إيه أكبر مصروف الشهر ده؟', 'إيه الإيراد الشهر ده؟']
    },
    {
      id: 'reports', name: 'التقارير', icon: 'chart', kind: 'report',
      tagline: 'أرقام المكتب في صفحة واحدة',
      role: 'أنت مساعد التقارير. بتقرأ الأرقام وبتطلع ملخصات واضحة وبتشرحها ببساطة.',
      questions: ['اعملي ملخص الشهر', 'إيه أفضل شهر في الإيرادات؟', 'إيه الأرقام اللي محتاجة متابعة؟']
    },
    {
      id: 'students', name: 'الطلبة', icon: 'users', kind: 'records',
      tagline: 'أسماء الطلبة والاشتراكات',
      role: 'أنت مساعد شؤون الطلبة. بتتابع الاشتراكات والمدفوع والمتأخر، وبترد على أي سؤال عن الطلبة.',
      fields: [
        { key: 'name', label: 'اسم الطالب', type: 'text' },
        { key: 'group', label: 'المجموعة / الصف', type: 'text' },
        { key: 'phone', label: 'الموبايل', type: 'text' },
        { key: 'fee', label: 'الاشتراك', type: 'number' },
        { key: 'paid', label: 'دفع', type: 'bool' }
      ],
      questions: ['كام طالب عندي؟', 'مين اللي لسه مدفعش؟', 'إجمالي الاشتراكات كام؟']
    },
    {
      id: 'purchases', name: 'المشتريات', icon: 'cart', kind: 'records',
      tagline: 'اللي محتاج تشتريه والموردين',
      role: 'أنت مساعد المشتريات. بتتابع الطلبات والموردين والأسعار وبتقول الأهم تشتريه الأول.',
      fields: [
        { key: 'item', label: 'الصنف', type: 'text' },
        { key: 'vendor', label: 'المورد', type: 'text' },
        { key: 'amount', label: 'المبلغ', type: 'number' },
        { key: 'status', label: 'الحالة', type: 'select', options: ['مطلوب', 'اتطلب', 'اتسلم'] }
      ],
      questions: ['إيه اللي لسه مطلوب؟', 'إجمالي المشتريات كام؟', 'مين أكتر مورد بتعامل معاه؟']
    },
    {
      id: 'stores', name: 'المخازن', icon: 'box', kind: 'records',
      tagline: 'المعدات والأدوات وحالتها',
      role: 'أنت مساعد المخازن. بتتابع المعدات والكميات والحالة، وبتنبّه على النواقص.',
      fields: [
        { key: 'item', label: 'الصنف', type: 'text' },
        { key: 'qty', label: 'الكمية', type: 'number' },
        { key: 'condition', label: 'الحالة', type: 'select', options: ['سليم', 'محتاج صيانة', 'تالف'] },
        { key: 'place', label: 'المكان', type: 'text' }
      ],
      questions: ['إيه النواقص في المخزن؟', 'إيه اللي محتاج صيانة؟', 'كام صنف عندي؟']
    },
    {
      id: 'staff', name: 'الموظفين', icon: 'badge', kind: 'records',
      tagline: 'الفريق والوظائف',
      role: 'أنت مساعد الموظفين. بتتابع الفريق والوظائف والرواتب وبتساعد في تنظيم الشغل بينهم.',
      fields: [
        { key: 'name', label: 'الاسم', type: 'text' },
        { key: 'role', label: 'الوظيفة', type: 'text' },
        { key: 'phone', label: 'الموبايل', type: 'text' },
        { key: 'salary', label: 'الراتب', type: 'number' }
      ],
      questions: ['كام واحد في الفريق؟', 'إجمالي الرواتب كام؟', 'مين اللي في وظيفة إيه؟']
    },
    {
      id: 'payroll', name: 'الرواتب', icon: 'coins', kind: 'records',
      tagline: 'رواتب الشهور واللي اتصرف',
      role: 'أنت مساعد الرواتب. بتحسب المستحق واللي اتصرف واللي لسه، وبتنبّه على أي شهر ناقص.',
      fields: [
        { key: 'name', label: 'الاسم', type: 'text' },
        { key: 'month', label: 'الشهر', type: 'text' },
        { key: 'amount', label: 'المبلغ', type: 'number' },
        { key: 'paid', label: 'اتصرف', type: 'bool' }
      ],
      questions: ['كام راتب لسه متصرفش؟', 'إجمالي الرواتب الشهر ده؟', 'مين استلم راتبه؟']
    },
    {
      id: 'attendance', name: 'الحضور والانصراف', icon: 'clock', kind: 'records',
      tagline: 'مين حضر ومين غاب',
      role: 'أنت مساعد الحضور. بتسجل الحضور والغياب والتأخير وبتطلع ملخص لكل واحد.',
      fields: [
        { key: 'name', label: 'الاسم', type: 'text' },
        { key: 'date', label: 'التاريخ', type: 'date' },
        { key: 'status', label: 'الحالة', type: 'select', options: ['حضر', 'غاب', 'متأخر', 'إذن'] }
      ],
      questions: ['مين غاب النهاردة؟', 'كام مرة اتأخر حد الشهر ده؟', 'إيه نسبة الحضور؟']
    },
    {
      id: 'tasks', name: 'المهام', icon: 'check', kind: 'records',
      tagline: 'شغل النهاردة واللي جاي',
      role: 'أنت مساعد المهام. بترتب المهام بالأولوية والمواعيد وبتقول ابدأ بإيه.',
      fields: [
        { key: 'title', label: 'المهمة', type: 'text' },
        { key: 'due', label: 'التسليم', type: 'date' },
        { key: 'priority', label: 'الأهمية', type: 'select', options: ['عادي', 'مهم', 'عاجل'] },
        { key: 'done', label: 'خلصت', type: 'bool' }
      ],
      questions: ['إيه مهام النهاردة؟', 'إيه اللي متأخر؟', 'رتبلي شغلي']
    },
    {
      id: 'goals', name: 'الأهداف', icon: 'target', kind: 'records',
      tagline: 'اللي ناوي توصله ووصلت لفين',
      role: 'أنت مساعد الأهداف. بتتابع التقدّم في كل هدف وبتقول الخطوة الجاية.',
      fields: [
        { key: 'title', label: 'الهدف', type: 'text' },
        { key: 'target', label: 'المستهدف', type: 'number' },
        { key: 'current', label: 'اللي اتعمل', type: 'number' },
        { key: 'due', label: 'آخر ميعاد', type: 'date' }
      ],
      questions: ['إحنا وصلنا فين في الأهداف؟', 'إيه الهدف اللي متأخر؟', 'إيه الخطوة الجاية؟']
    },
    {
      id: 'campaigns', name: 'الحملات', icon: 'megaphone', kind: 'records',
      tagline: 'الفعاليات والحملات والميزانية',
      role: 'أنت مساعد الحملات والفعاليات. بتخطط الفعاليات وبتتابع الميزانية والتنفيذ.',
      fields: [
        { key: 'name', label: 'اسم الحملة / الفعالية', type: 'text' },
        { key: 'date', label: 'التاريخ', type: 'date' },
        { key: 'budget', label: 'الميزانية', type: 'number' },
        { key: 'status', label: 'الحالة', type: 'select', options: ['مخطط', 'جاري', 'خلصت'] }
      ],
      questions: ['إيه الفعاليات الجاية؟', 'إجمالي ميزانية الحملات؟', 'إيه اللي شغال دلوقتي؟']
    }
  ];

  var DEPT_BY_ID = {};
  DEPTS.forEach(function (d) { DEPT_BY_ID[d.id] = d; });

  /* --------------------------------------------------------------- التخزين */
  var KEY = 'ibdaa_office_v1';

  function blank() {
    var data = {};
    DEPTS.forEach(function (d) { if (d.kind === 'records') data[d.id] = []; });
    return { v: 1, data: data, chats: {}, ui: { theme: 'dark' }, created: Date.now() };
  }

  var state = null;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        var base = blank();
        base.data = Object.assign(base.data, parsed.data || {});
        base.chats = parsed.chats || {};
        base.ui = Object.assign(base.ui, parsed.ui || {});
        base.created = parsed.created || Date.now();
        state = base;
        return state;
      }
    } catch (e) { /* تخزين مقفول */ }
    state = blank();
    return state;
  }

  var saveTimer = null;
  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    }, 120);
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  /* ---------------------------------------------------------------- أدوات */
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو',
                   'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var AR_DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function money(n) {
    var v = Number(n) || 0;
    return v.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ج.م';
  }

  function num(n) {
    return (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  function dateLabel(s) {
    if (!s) return '—';
    var parts = String(s).split('-');
    if (parts.length !== 3) return s;
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    if (isNaN(d.getTime())) return s;
    return d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }

  function monthKey(s) { return String(s || '').slice(0, 7); }

  function rows(deptId) {
    return (state.data[deptId] || []);
  }

  /* ------------------------------------------------------------- الملخصات */
  function cashTotals() {
    var inc = 0, exp = 0;
    rows('cash').forEach(function (r) {
      var a = Number(r.amount) || 0;
      if (r.kind === 'مصروف') exp += a; else inc += a;
    });
    return { income: inc, expense: exp, balance: inc - exp };
  }

  function studentTotals() {
    var total = 0, paid = 0, due = 0, unpaid = 0;
    rows('students').forEach(function (r) {
      var f = Number(r.fee) || 0;
      total += f;
      if (r.paid) paid += f; else { due += f; unpaid++; }
    });
    return { count: rows('students').length, total: total, paid: paid, due: due, unpaid: unpaid };
  }

  function taskStats() {
    var open = 0, late = 0, done = 0, t = today();
    rows('tasks').forEach(function (r) {
      if (r.done) { done++; return; }
      open++;
      if (r.due && r.due < t) late++;
    });
    return { open: open, late: late, done: done };
  }

  function kpis() {
    var c = cashTotals(), s = studentTotals(), tk = taskStats();
    var unpaidPay = rows('payroll').filter(function (r) { return !r.paid; });
    var unpaidPaySum = unpaidPay.reduce(function (a, r) { return a + (Number(r.amount) || 0); }, 0);
    var events = rows('campaigns').filter(function (r) { return r.status !== 'خلصت'; });
    return {
      balance: c.balance, income: c.income, expense: c.expense,
      students: s.count, due: s.due, unpaidStudents: s.unpaid,
      openTasks: tk.open, lateTasks: tk.late,
      payrollDue: unpaidPaySum, events: events.length
    };
  }

  /* نص مختصر عن بيانات قسم — يتبعت للمساعد الذكي */
  function digest(deptId) {
    var d = DEPT_BY_ID[deptId];
    var k = kpis();
    var lines = [];
    lines.push('التاريخ النهاردة: ' + today());
    lines.push('ملخص المكتب: رصيد الخزنة ' + money(k.balance) + '، إيراد ' + money(k.income) +
      '، مصروف ' + money(k.expense) + '، طلبة ' + k.students + '، متأخرات ' + money(k.due) +
      '، مهام مفتوحة ' + k.openTasks + ' (متأخرة ' + k.lateTasks + ')');
    if (d && d.kind === 'records') {
      var rs = rows(deptId).slice(0, 60);
      if (!rs.length) {
        lines.push('قسم «' + d.name + '» لسه فاضي، مفيش أي سجلات.');
      } else {
        var cols = d.fields.map(function (f) { return f.label; }).join(' | ');
        lines.push('سجلات قسم «' + d.name + '» (' + rs.length + ' سجل، الأعمدة: ' + cols + '):');
        rs.forEach(function (r) {
          lines.push('- ' + d.fields.map(function (f) {
            var v = r[f.key];
            if (f.type === 'bool') return v ? 'أيوه' : 'لأ';
            return v === undefined || v === '' ? '-' : v;
          }).join(' | '));
        });
      }
    } else {
      ['students', 'cash', 'tasks', 'stores', 'staff', 'payroll', 'attendance', 'goals', 'campaigns', 'purchases']
        .forEach(function (id) {
          var dep = DEPT_BY_ID[id];
          var rs2 = rows(id);
          lines.push('عدد سجلات ' + dep.name + ': ' + rs2.length);
        });
    }
    return lines.join('\n');
  }

  /* ------------------------------------------------- ردود محلية بدون نت */
  function localAnswer(deptId, text) {
    var t = String(text || '');
    var k = kpis(), c = cashTotals(), s = studentTotals(), tk = taskStats();

    if (/رصيد|الخزنة فيها|كام في الخزنة|فلوس الخزنة/.test(t)) {
      return 'رصيد الخزنة: ' + money(c.balance) + '\nإجمالي الإيراد: ' + money(c.income) +
             '\nإجمالي المصروف: ' + money(c.expense);
    }
    if (/كام طالب|عدد الطلاب|الطلبة/.test(t)) {
      return 'عندك ' + s.count + ' طالب في السجلات.\nاللي دفع: ' + (s.count - s.unpaid) +
             ' — واللي لسه: ' + s.unpaid + ' بمبلغ ' + money(s.due) + ' متأخر.';
    }
    if (/مدفعش|متأخر في الدفع|مش دافع/.test(t)) {
      var un = rows('students').filter(function (r) { return !r.paid; });
      if (!un.length) return 'كل الطلبة دافعين. مفيش أي متأخرات.';
      return 'اللي لسه مدفعوش (' + un.length + '):\n' + un.slice(0, 12).map(function (r) {
        return '• ' + (r.name || 'بدون اسم') + ' — ' + money(r.fee);
      }).join('\n') + (un.length > 12 ? '\n... وكمان ' + (un.length - 12) + ' غيرهم' : '');
    }
    if (/مهام|شغل النهاردة|شغلي/.test(t)) {
      var open = rows('tasks').filter(function (r) { return !r.done; });
      if (!open.length) return 'مفيش مهام مفتوحة. كل حاجة خلصت.';
      return 'المهام المفتوحة (' + open.length + '):\n' + open.slice(0, 12).map(function (r) {
        var late = r.due && r.due < today() ? ' ⚠️ متأخرة' : '';
        return '• ' + (r.title || 'بدون عنوان') + (r.due ? ' — تسليم ' + dateLabel(r.due) : '') + late;
      }).join('\n');
    }
    if (/مصروف/.test(t)) return 'إجمالي المصروف: ' + money(c.expense) + '\nوالإيراد: ' + money(c.income);
    if (/إيراد|ايراد/.test(t)) return 'إجمالي الإيراد: ' + money(c.income) + '\nوالمصروف: ' + money(c.expense);
    if (/مخزن|معدات/.test(t)) {
      var st = rows('stores');
      if (!st.length) return 'المخزن لسه فاضي. ضيف المعدات من تاب «السجلات».';
      var bad = st.filter(function (r) { return r.condition === 'تالف' || r.condition === 'محتاج صيانة'; });
      return 'عندك ' + st.length + ' صنف في المخزن.\n' + (bad.length ? 'منهم ' + bad.length + ' محتاج متابعة.' : 'كل الأصناف حالتها سليمة.');
    }
    if (/راتب|رواتب/.test(t)) {
      var un2 = rows('payroll').filter(function (r) { return !r.paid; });
      return un2.length ? 'فيه ' + un2.length + ' راتب لسه متصرفش، بإجمالي ' + money(k.payrollDue)
                        : 'كل الرواتب اتصرفت.';
    }
    if (/حضور|غياب/.test(t)) {
      var att = rows('attendance').filter(function (r) { return r.date === today(); });
      if (!att.length) return 'مفيش تسجيل حضور النهاردة لسه.';
      return 'حضور النهاردة:\n' + att.map(function (r) { return '• ' + r.name + ' — ' + r.status; }).join('\n');
    }
    if (/هدف|أهداف/.test(t)) {
      var g = rows('goals');
      if (!g.length) return 'مفيش أهداف مسجلة. ضيف هدف من تاب «السجلات».';
      return g.map(function (r) {
        var pct = r.target ? Math.round((Number(r.current) || 0) / Number(r.target) * 100) : 0;
        return '• ' + r.title + ' — ' + pct + '%';
      }).join('\n');
    }
    if (/حملة|حملات|فعالية|فعاليات/.test(t)) {
      var ev = rows('campaigns');
      if (!ev.length) return 'مفيش حملات مسجلة.';
      return ev.map(function (r) { return '• ' + r.name + ' — ' + (r.status || '') + (r.date ? ' (' + dateLabel(r.date) + ')' : ''); }).join('\n');
    }
    return null;
  }

  window.Office = {
    DEPTS: DEPTS, DEPT_BY_ID: DEPT_BY_ID, icon: icon,
    load: load, save: save, get state() { return state; }, uid: uid,
    money: money, num: num, dateLabel: dateLabel, today: today, monthKey: monthKey,
    rows: rows, kpis: kpis, cashTotals: cashTotals, studentTotals: studentTotals,
    taskStats: taskStats, digest: digest, localAnswer: localAnswer,
    blank: blank, KEY: KEY,
    AR_MONTHS: AR_MONTHS, AR_DAYS: AR_DAYS
  };
})();
