/* ==========================================================================
   مكتب إبداع — محرك المحادثة مع المساعدين
   رد فوري من بيانات المكتب + ذكاء اصطناعي حقيقي لما النت متاح.
   ========================================================================== */
(function () {
  'use strict';

  var ENDPOINT = 'https://text.pollinations.ai/openai?referrer=ibdaa-office';
  var MAX_HISTORY = 12;
  var busy = {};      // قسم شغال عليه دلوقتي
  var cooldown = {};  // وقت مسموح فيه بمحاولة جديدة
  var timers = {};

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function thread(deptId) {
    var st = Office.state;
    if (!st.chats[deptId]) st.chats[deptId] = [];
    return st.chats[deptId];
  }

  function systemPrompt(dept) {
    var lines = [];
    lines.push('انت مساعد قسم «' + dept.name + '» جوه مكتب «إبداع» — أكاديمية إبداع في أسيوط، مصر.');
    lines.push('صاحب المكتب اسمه عبده: مصمم جرافيك في الأكاديمية، بيدخل بيانات على Excel، وبيظّم فعاليات للطلبة.');
    lines.push(dept.role);
    lines.push('قواعد الرد: اتكلم مصري بسيط ومباشر، ردود قصيرة ومنظمة بنقط لو فيها أكتر من حاجة.');
    lines.push('ممنوع تخترع أرقام أو أسماء. استخدم بس البيانات المرفقة. لو البيانات مش كفاية اطلب اللي ناقص.');
    lines.push('لو طلب منك حساب، احسبه من الأرقام اللي تحت ووريه الخطوات باختصار.');
    lines.push('متكتبش كود برمجي ولا جداول ماركداون معقدة. استخدم إيموجي بسيط عند الحاجة بس.');
    lines.push('');
    lines.push('بيانات المكتب الحقيقية:');
    lines.push(Office.digest(dept.id));
    return lines.join('\n');
  }

  function callAI(deptId, retry) {
    var dept = Office.DEPT_BY_ID[deptId];
    var t = thread(deptId);
    var history = t.slice(-MAX_HISTORY).map(function (m) {
      return { role: m.r === 'user' ? 'user' : 'assistant', content: m.t };
    });
    var body = {
      model: 'openai',
      messages: [{ role: 'system', content: systemPrompt(dept) }].concat(history),
      temperature: 0.6,
      referrer: 'ibdaa-office'
    };

    busy[deptId] = true;
    paint(deptId);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        return { res: res, data: data };
      });
    }).then(function (out) {
      var res = out.res, data = out.data;
      if (res.ok && data && data.choices && data.choices[0] && data.choices[0].message) {
        var text = String(data.choices[0].message.content || '').trim();
        busy[deptId] = false;
        if (!text) {
          addMsg(deptId, 'ai', 'مقدرتش أطلع رد المرة دي. جرّب تسأل بصيغة تانية.', 'ai');
        } else {
          addMsg(deptId, 'ai', text, 'ai');
        }
        paint(deptId);
        return;
      }
      var code = data && data.error && data.error.code;
      if (res.status === 402 || code === 'FREE_LIMIT') {
        var wait = 45;
        var m = /retry after (\d+)\s*s/i.exec((data.error && data.error.message) || '');
        if (m) wait = Math.min(70, Math.max(5, parseInt(m[1], 10)));
        busy[deptId] = false;
        if (!retry) {
          cooldown[deptId] = Date.now() + wait * 1000;
          addMsg(deptId, 'ai', 'الخدمة المجانية بتسمح برد واحد كل ٤٥ ثانية. هستنى ' + wait +
                 ' ثانية وأبعت سؤالك تاني لوحده.', 'note');
          paint(deptId);
          clearTimeout(timers[deptId]);
          timers[deptId] = setTimeout(function () { callAI(deptId, true); }, (wait + 2) * 1000);
        } else {
          addMsg(deptId, 'ai', 'الخدمة لسه مشغولة. استنى شوية وجرّب تاني، أو اسألني سؤال من الأسئلة السريعة تحت وهجاوبك من بياناتك على طول.', 'note');
          paint(deptId);
        }
        return;
      }
      busy[deptId] = false;
      addMsg(deptId, 'ai', 'حصلت مشكلة في الاتصال بالمساعد (كود ' + res.status + '). بياناتك محفوظة، جرّب تاني بعد شوية.', 'note');
      paint(deptId);
    }).catch(function () {
      busy[deptId] = false;
      addMsg(deptId, 'ai', 'مفيش اتصال بالإنترنت دلوقتي، فمش قادر أوصل للمساعد الذكي. باقي المكتب شغال عادي وبياناتك محفوظة.', 'note');
      paint(deptId);
    });
  }

  function addMsg(deptId, role, text, src) {
    thread(deptId).push({ r: role, t: text, src: src || '', ts: Date.now() });
    if (thread(deptId).length > 60) thread(deptId).splice(0, thread(deptId).length - 60);
    Office.save();
  }

  function statusLine(deptId) {
    var online = navigator.onLine;
    var cls = 'dot', label = 'متصل — المساعد الذكي شغال';
    if (busy[deptId]) { cls = 'dot wait'; label = 'المساعد بيكتب...'; }
    else if (!online) { cls = 'dot off'; label = 'مفيش نت — برد عليك من بياناتك'; }
    else if (cooldown[deptId] && Date.now() < cooldown[deptId]) {
      cls = 'dot wait';
      label = 'الخدمة المجانية بتسمح برد كل ٤٥ ثانية';
    }
    return '<div class="chat-status"><span class="' + cls + '"></span><span>' + label + '</span></div>';
  }

  function bubbleHTML(m, dept) {
    var me = m.r === 'user';
    var src = m.src === 'data' ? '<span class="src">من بياناتك مباشرة</span>'
            : (m.src === 'ai' ? '' : '');
    return '<div class="msg ' + (me ? 'me' : 'ai') + '">' +
      (me ? '' : '<div class="msg-avatar">' + Office.icon('sparkle') + '</div>') +
      '<div class="bubble">' + esc(m.t) + src + '</div></div>';
  }

  function mount(container, dept) {
    var t = thread(dept.id);
    var chips = (dept.questions || []).map(function (q) {
      return '<button class="chip" type="button" data-q="' + esc(q) + '">' + esc(q) + '</button>';
    }).join('');

    container.innerHTML =
      '<div class="chat-wrap">' +
        statusLine(dept.id) +
        '<div class="chat" id="chatScroll">' +
          (t.length ? t.map(function (m) { return bubbleHTML(m, dept); }).join('')
                    : '<div class="msg ai"><div class="msg-avatar">' + Office.icon('sparkle') + '</div>' +
                      '<div class="bubble">أهلاً يا عبده 👋 أنا مساعد قسم «' + esc(dept.name) + '». ' +
                      'اسألني أي حاجة عن شغل القسم، وأنا أرد من بياناتك الحقيقية. لو النت شغال، أقدر كمان أساعدك في التخطيط والكتابة والحساب.</div></div>') +
          (busy[dept.id] ? '<div class="msg ai"><div class="msg-avatar">' + Office.icon('sparkle') +
            '</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>' : '') +
        '</div>' +
        '<div class="chips">' + chips + '</div>' +
        '<div class="chat-input">' +
          '<textarea class="chat-box" id="chatBox" rows="1" placeholder="اكتب سؤالك هنا..."></textarea>' +
          '<button class="send-btn" id="chatSend" type="button" aria-label="إرسال">' + Office.icon('send') + '</button>' +
        '</div>' +
      '</div>';

    var box = container.querySelector('#chatBox');
    var send = container.querySelector('#chatSend');
    var scroll = container.querySelector('#chatScroll');

    function scrollDown() { if (scroll) scroll.scrollTop = scroll.scrollHeight + 400; }
    scrollDown();

    function fire() {
      var text = (box.value || '').trim();
      if (!text || busy[dept.id]) return;
      box.value = '';
      sendMessage(dept.id, text);
    }

    send.addEventListener('click', fire);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fire(); }
    });
    Array.prototype.forEach.call(container.querySelectorAll('.chip'), function (c) {
      c.addEventListener('click', function () { sendMessage(dept.id, c.getAttribute('data-q')); });
    });
    setTimeout(function () { if (box) box.focus(); }, 120);
  }

  function paint(deptId) {
    var host = document.getElementById('panelBody');
    if (!host) return;
    var dept = Office.DEPT_BY_ID[deptId];
    var t = thread(deptId);
    var scroll = host.querySelector('#chatScroll');
    var atBottom = scroll ? (scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 120) : true;
    var statusHost = host.querySelector('.chat-status');
    if (statusHost) statusHost.outerHTML = statusLine(deptId);
    if (scroll) {
      scroll.innerHTML = t.map(function (m) { return bubbleHTML(m, dept); }).join('') +
        (busy[deptId] ? '<div class="msg ai"><div class="msg-avatar">' + Office.icon('sparkle') +
          '</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div></div>' : '');
      if (atBottom) scroll.scrollTop = scroll.scrollHeight + 400;
    }
    var sb = host.querySelector('#chatSend');
    if (sb) sb.disabled = !!busy[deptId];
  }

  function sendMessage(deptId, text) {
    if (!text || busy[deptId]) return;
    addMsg(deptId, 'user', text, 'user');

    var wantsWork = /اعمل|اعملي|اعملّي|اكتب|اقترح|جهّز|جهز|خطط|رتّب|رتب|ساعدني|اشرح|حلّل|حلل|فكّر|فكر/.test(text);
    var local = (!wantsWork && text.trim().length <= 45) ? Office.localAnswer(deptId, text) : null;
    if (local) {
      addMsg(deptId, 'ai', local, 'data');
      paint(deptId);
      return;
    }
    if (!navigator.onLine) {
      addMsg(deptId, 'ai', 'مفيش نت دلوقتي فمش قادر أسأل المساعد الذكي. لكن أقدر أجاوبك من بياناتك على أسئلة زي: رصيد الخزنة، الطلبة اللي مدفعوش، المهام، المخزن، الرواتب، الحضور. جرّب واحد منهم.', 'note');
      paint(deptId);
      return;
    }
    paint(deptId);
    callAI(deptId, false);
  }

  window.Chat = {
    mount: mount,
    send: sendMessage,
    isBusy: function (id) { return !!busy[id]; }
  };
})();
