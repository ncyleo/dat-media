/* DAT 選修單元二 創意數碼媒體 · 三欄自學 */
(function () {
  const LS_KEY = 'dat-media-3col-progress-v1';
  const BANK = window.MEDIA_BANK || { lessons: [] };
  const LESSON_DATA = { L1: window.MEDIA_L1, L2: window.MEDIA_L2, L3: window.MEDIA_L3, L4: window.MEDIA_L4, L5: window.MEDIA_L5, L6: window.MEDIA_L6, L7: window.MEDIA_L7, L8: window.MEDIA_L8, L9: window.MEDIA_L9, L10: window.MEDIA_L10, L11: window.MEDIA_L11, L12: window.MEDIA_L12, L13: window.MEDIA_L13, L14: window.MEDIA_L14 };
  function lessonData(id) { return LESSON_DATA[id] || { teach: '', practices: [], support: {} }; }
  const LESSONS = BANK.lessons || [];

  let currentId = 'L1';
  let hintStep = 0;
  let progress = loadProgress();

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveProgress() { try { localStorage.setItem(LS_KEY, JSON.stringify(progress)); } catch (e) {} }
  function isDone(id) { return !!(progress.done && progress.done[id]); }
  function markDone(id) {
    if (!progress.done) progress.done = {};
    progress.done[id] = true;
    saveProgress(); renderNav(); updateProgressTag();
  }
  function clearProgress() {
    if (!confirm('確定重置所有進度？')) return;
    progress = {};
    try { localStorage.removeItem(LS_KEY); } catch (e) {}
    renderNav(); updateProgressTag(); showLesson(currentId);
  }
  function updateProgressTag() {
    const live = LESSONS.filter(l => l.live);
    const done = live.filter(l => isDone(l.id)).length;
    const el = $('progressTag');
    if (el) el.textContent = '已完成 ' + done + '／' + live.length;
  }
  function findLesson(id) { return LESSONS.find(l => l.id === id); }

  function renderNav() {
    const box = $('navList');
    if (!box) return;
    let html = '<button type="button" class="nav-item' + (currentId === 'home' ? ' active' : '') + '" data-id="home">' +
      '<span class="ord">⌂</span><span class="ttl">學習地圖</span></button>';
    html += '<div class="nav-ch">選修單元二 · 創意數碼媒體</div>';
    LESSONS.forEach(l => {
      const locked = !l.live;
      const active = currentId === l.id ? ' active' : '';
      const star = isDone(l.id) ? '<span class="star">★</span>' : '';
      const soon = locked ? '<span class="soon">稍後</span>' : '';
      html += '<button type="button" class="nav-item' + active + (locked ? ' locked' : '') + '" data-id="' + esc(l.id) + '">' +
        '<span class="ord">' + l.n + '</span>' +
        '<span class="ttl">第' + l.n + '課 ' + esc(l.title) + ' ' + soon + '</span>' + star + '</button>';
    });
    box.innerHTML = html;
    box.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => showLesson(btn.getAttribute('data-id')));
    });
  }

  function refGroupsHtml(l) {
    let h = '';
    (l.refs || []).forEach(g => {
      const body = g.text ? esc(g.text) : (g.items || []).map(esc).join('、');
      h += '<div class="ref-line">' + (g.label ? '<span class="ref-lab">' + esc(g.label) + '</span>：' : '') + body + '</div>';
      if (g.note) h += '<div class="ref-note">註：' + esc(g.note) + '</div>';
    });
    return h;
  }

  function refsHtml(highlight) {
    let h = '<div class="refs"><p style="margin:.2rem 0"><strong>參考 past paper</strong></p><ol>';
    LESSONS.forEach(l => {
      h += '<li' + (l.id === highlight ? ' class="ref-current"' : '') + '><div class="ref-lesson">第' + l.n + '課 ' + esc(l.title) +
        (l.live ? '' : '<span class="soon-tag">稍後</span>') + '</div>' + refGroupsHtml(l) + '</li>';
    });
    return h + '</ol></div>';
  }

  function renderHome() {
    let h = '<div class="welcome"><h2>' + esc(BANK.titleZh) + '</h2>';
    h += '<p>左欄揀課；中欄短講＋練習；右欄「定義 · 範例 · 引導提示」（撳「提示」逐步解鎖）。</p>';
    h += '<div class="map-grid">';
    LESSONS.forEach(l => {
      h += '<button type="button" class="map-card' + (l.live ? ' live' : '') + '" data-go="' + esc(l.id) + '">' +
        '<span class="num">第 ' + l.n + ' 課</span><span class="name">' + esc(l.title) + '</span>' +
        '<span class="state">' + (l.live ? (isDone(l.id) ? '已完成 ★' : '可學') : '稍後') + '</span></button>';
    });
    h += '</div>' + refsHtml('') + '</div>';
    return h;
  }

  function renderSupport(lesson) {
    const box = $('supportBody');
    if (!box) return;
    if (!lesson || lesson.id === 'home') {
      box.innerHTML = '<p class="muted">左欄揀課 → 中欄睇教學同做練習 → 右欄睇定義、例子同引導提示。</p>' + refsHtml('');
      return;
    }
    if (!lesson.live) {
      box.innerHTML = '<h3>定義</h3><p class="muted">第' + lesson.n + '課「' + esc(lesson.title) + '」稍後推出。</p>' +
        '<h3>參考 past paper</h3><div class="hint-card ref-side">' + refGroupsHtml(lesson) + '</div>';
      return;
    }
    const s = lessonData(lesson.id).support || {};
    let h = '<h3>定義</h3><dl class="defs">';
    (s.definitions || []).forEach(d => { h += '<dt>' + esc(d[0]) + '</dt><dd>' + esc(d[1]) + '</dd>'; });
    h += '</dl>';
    h += '<h3>範例</h3><div class="hint-card"><div class="hint-lab">例子</div>' + esc(s.example || '') + '</div>';
    h += '<h3>溫習口訣</h3><div class="hint-card"><div class="hint-lab">記住</div>' + esc(s.tip || '') + '</div>';
    const hints = s.guidedHints || [];
    h += '<h3>引導提示</h3><p class="muted">提示是引導問題，不會直接說出答案。撳中欄「提示」逐步解鎖。</p>';
    hints.forEach((t, i) => {
      const show = hintStep > i;
      h += '<div class="hint-card ' + (show ? 'open' : 'locked') + '"><div class="hint-lab">提示 ' + (i + 1) +
        (show ? '' : '（未解鎖）') + '</div>' + (show ? '<div>' + esc(t) + '</div>' : '<div class="muted">再撳「提示」解鎖</div>') + '</div>';
    });
    h += '<h3>參考 past paper</h3><div class="hint-card ref-side">' + refGroupsHtml(lesson) + '</div>';
    box.innerHTML = h;
  }

  const TYPE_ZH = { mcq: '選擇題', fill: '填空題', match: '配對題' };

  function practiceHtml(L) {
    let h = '<div class="tryit"><h3>Try it · 練習</h3>';
    L.practices.forEach((pr, k) => {
      h += '<div class="practice-item" data-k="' + k + '"><h4>練習 ' + (k + 1) + ' · ' + TYPE_ZH[pr.type] + '</h4>';
      h += '<p class="try-note">' + esc(pr.prompt) + '</p>';
      if (pr.type === 'mcq') {
        h += '<div class="mcq-opts">';
        pr.choices.forEach((c, i) => {
          h += '<label><input type="radio" name="mcq' + k + '" value="' + i + '"><span>' + esc(c) + '</span></label>';
        });
        h += '</div>';
      } else if (pr.type === 'fill') {
        h += '<div class="fill-fields">';
        pr.fields.forEach((f, i) => {
          h += '<div class="fill-row"><label>' + esc(f.label) + '</label><input type="text" data-idx="' + i +
            '" autocomplete="off" placeholder="' + esc(f.placeholder || '輸入答案') + '"></div>';
        });
        h += '</div>';
        if (pr.note) h += '<p class="muted">' + esc(pr.note) + '</p>';
      } else if (pr.type === 'match') {
        h += '<div class="match-list">';
        pr.items.forEach((it, i) => {
          h += '<div class="match-row"><span class="m-left">' + esc(it.text) + '</span><select data-idx="' + i + '"><option value="">— 揀配對 —</option>';
          pr.options.forEach((o, oi) => { h += '<option value="' + oi + '">' + esc(o) + '</option>'; });
          h += '</select></div>';
        });
        h += '</div>';
      }
      h += '<div class="btn-row"><button type="button" class="btn btn-primary" data-act="check">檢查答案</button>' +
        '<button type="button" class="btn btn-ghost" data-act="hint">提示</button>' +
        '<button type="button" class="btn" data-act="retry">重試</button></div>';
      h += '<div class="status info" data-role="status"></div>';
      h += '<div class="tip" data-role="explain" style="display:none"></div>';
      h += '</div>';
    });
    return h + '</div>';
  }

  function norm(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, '');
  }

  function bindPractices(lesson) {
    const L = lessonData(lesson.id);
    const solved = {};
    document.querySelectorAll('.practice-item').forEach(item => {
      const k = +item.getAttribute('data-k');
      const pr = L.practices[k];
      const status = item.querySelector('[data-role="status"]');
      const explain = item.querySelector('[data-role="explain"]');
      const setStatus = (t, cls) => { status.textContent = t; status.className = 'status ' + cls; };
      const reveal = () => { explain.style.display = 'block'; explain.innerHTML = '<strong>講解：</strong>' + esc(pr.explain || ''); };

      item.querySelector('[data-act="hint"]').addEventListener('click', () => {
        hintStep = Math.min(hintStep + 1, ((L.support || {}).guidedHints || []).length);
        renderSupport(lesson);
      });
      item.querySelector('[data-act="retry"]').addEventListener('click', () => {
        item.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; });
        item.querySelectorAll('input[type="text"]').forEach(i => { i.value = ''; i.style.borderColor = ''; i.style.background = ''; });
        item.querySelectorAll('select').forEach(s => { s.value = ''; });
        item.querySelectorAll('.match-row').forEach(r => { r.style.borderColor = ''; r.style.background = ''; });
        item.querySelectorAll('label').forEach(l => l.classList.remove('correct-mark', 'wrong-mark'));
        setStatus('', 'info');
        explain.style.display = 'none';
      });
      item.querySelector('[data-act="check"]').addEventListener('click', () => {
        let ok = false, incomplete = false;
        if (pr.type === 'mcq') {
          const sel = item.querySelector('input[name="mcq' + k + '"]:checked');
          if (!sel) { setStatus('請先揀一個選項。', 'info'); return; }
          const idx = +sel.value;
          item.querySelectorAll('.mcq-opts label').forEach((lb, i) => {
            lb.classList.remove('correct-mark', 'wrong-mark');
            if (i === pr.answer) lb.classList.add('correct-mark');
            else if (i === idx) lb.classList.add('wrong-mark');
          });
          ok = idx === pr.answer;
        } else if (pr.type === 'fill' && pr.anyOrder) {
          const used = {};
          const vals = pr.fields.map((f, i) => norm(item.querySelector('input[data-idx="' + i + '"]').value));
          if (vals.some(v => !v)) {
            pr.fields.forEach((f, i) => { if (!vals[i]) item.querySelector('input[data-idx="' + i + '"]').style.borderColor = '#f59e0b'; });
            setStatus('請填齊所有欄（橙色＝未填）。', 'info'); return;
          }
          ok = true;
          pr.fields.forEach((f, i) => {
            const inp = item.querySelector('input[data-idx="' + i + '"]');
            const hit = pr.fields.findIndex((g, gi) => !used[gi] && (g.accepted || [g.answer]).map(norm).includes(vals[i]));
            const dup = hit < 0 && pr.fields.some(g => (g.accepted || [g.answer]).map(norm).includes(vals[i]));
            if (hit >= 0) { used[hit] = true; inp.style.borderColor = '#10b981'; inp.style.background = '#ecfdf5'; }
            else { ok = false; inp.style.borderColor = '#f87171'; inp.style.background = '#fef2f2'; if (dup) inp.title = '重複'; }
          });
          reveal();
          if (ok && Object.keys(used).length === pr.fields.length) { setStatus('正確！★', 'ok'); solved[k] = true; if (Object.keys(solved).length === L.practices.length) markDone(lesson.id); }
          else { setStatus('未啱。可撳「提示」睇引導問題，再試一次。', 'err'); if (hintStep < 1) { hintStep = 1; renderSupport(lesson); } }
          return;
        } else if (pr.type === 'fill') {
          ok = true;
          pr.fields.forEach((f, i) => {
            const inp = item.querySelector('input[data-idx="' + i + '"]');
            const v = norm(inp.value);
            if (!v) { incomplete = true; ok = false; inp.style.borderColor = '#f59e0b'; return; }
            if ((f.accepted || [f.answer]).map(norm).includes(v)) { inp.style.borderColor = '#10b981'; inp.style.background = '#ecfdf5'; }
            else { ok = false; inp.style.borderColor = '#f87171'; inp.style.background = '#fef2f2'; }
          });
          if (incomplete) { setStatus('請填齊所有欄（橙色＝未填）。', 'info'); return; }
        } else if (pr.type === 'match') {
          ok = true;
          item.querySelectorAll('select').forEach(sel => {
            const i = +sel.getAttribute('data-idx');
            const row = sel.closest('.match-row');
            if (sel.value === '') { incomplete = true; ok = false; row.style.borderColor = '#f59e0b'; return; }
            if (+sel.value === pr.answers[i]) { row.style.borderColor = '#10b981'; row.style.background = '#ecfdf5'; }
            else { ok = false; row.style.borderColor = '#f87171'; row.style.background = '#fef2f2'; }
          });
          if (incomplete) { setStatus('請完成所有配對。', 'info'); return; }
        }
        reveal();
        if (ok) {
          setStatus('正確！★', 'ok');
          solved[k] = true;
          if (Object.keys(solved).length === L.practices.length) markDone(lesson.id);
        } else {
          setStatus('未啱。可撳「提示」睇引導問題，再試一次。', 'err');
          if (hintStep < 1) { hintStep = 1; renderSupport(lesson); }
        }
      });
    });
  }

  function showLesson(id) {
    currentId = id;
    hintStep = 0;
    const mid = $('practiceBody');
    if (id === 'home') {
      mid.innerHTML = renderHome();
      mid.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => showLesson(b.getAttribute('data-go'))));
      renderSupport(null); renderNav(); mid.scrollTop = 0; return;
    }
    const lesson = findLesson(id);
    if (!lesson) return;
    if (!lesson.live) {
      mid.innerHTML = '<div class="lesson-head"><span class="pill">第 ' + lesson.n + ' 課</span><h2>' + esc(lesson.title) + '</h2></div>' +
        '<div class="soon-box"><p><strong>稍後推出。</strong>這一課的教學內容還未製作。</p>' +
        '<p><strong>參考 past paper</strong></p><div class="ref-side">' + refGroupsHtml(lesson) + '</div></div>' +
        '<div class="btn-row"><button type="button" class="btn btn-primary" id="backL1">返回第 1 課</button></div>';
      $('backL1').addEventListener('click', () => showLesson('L1'));
      renderSupport(lesson); renderNav(); mid.scrollTop = 0; return;
    }
    const L = lessonData(lesson.id);
    mid.innerHTML = L.teach + practiceHtml(L) +
      '<h3 class="sec-title">參考 past paper</h3>' + refsHtml(lesson.id) +
      '<div class="btn-row"><button type="button" class="btn" id="goHome">返回學習地圖</button></div>';
    $('goHome').addEventListener('click', () => showLesson('home'));
    bindPractices(lesson);
    renderSupport(lesson); renderNav(); mid.scrollTop = 0;
  }

  function openLightbox(src, alt) {
    const lb = $('imgLightbox');
    $('lightboxImg').src = src; $('lightboxImg').alt = alt || '放大圖';
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  }
  function closeLightbox() {
    const lb = $('imgLightbox'); lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); $('lightboxImg').src = '';
  }
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.closest('#practiceBody, #supportBody') && !t.closest('.lightbox')) { openLightbox(t.src, t.alt); return; }
    if (t && (t.id === 'imgLightbox' || t.id === 'btnCloseLightbox' || t.id === 'lightboxImg')) closeLightbox();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  $('btnToggleLeft').addEventListener('click', () => {
    document.body.classList.toggle('hide-left');
    $('btnToggleLeft').textContent = document.body.classList.contains('hide-left') ? '顯示目錄' : '隱藏目錄';
  });
  $('btnToggleRight').addEventListener('click', () => {
    document.body.classList.toggle('hide-right');
    $('btnToggleRight').textContent = document.body.classList.contains('hide-right') ? '顯示支援' : '隱藏支援';
  });
  $('btnReset').addEventListener('click', clearProgress);

  renderNav();
  updateProgressTag();
  showLesson('L1');
})();
