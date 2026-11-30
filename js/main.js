/* 啟動、結果視窗、列表頁、隨機再抽、hash 路由 */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.main = (function () {
  const cfg = FoodWheel.config;
  const types = FoodWheel.types;
  const wheel = FoodWheel.wheel;
  const listing = FoodWheel.listing;
  const geo = FoodWheel.geo;
  const esc = listing.esc;
  const $ = sel => document.querySelector(sel);

  const state = {
    rotation: 0,      // 轉盤累積角度
    spinning: false,
    pending: null,    // 這次抽中的類型
    lastPickId: null, // 隨機再抽：避免連續抽到同一張
    lastFocus: null
  };

  let el = {};

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ---------- 轉盤頁 ---------- */

  function setRotation(deg, ms) {
    el.canvas.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(0.12, 0.65, 0.18, 1)' : 'none';
    el.canvas.style.transform = 'rotate(' + deg + 'deg)';
  }

  function redrawWheel() {
    const list = types.all();
    wheel.draw(el.canvas, list);
    // 類型數量改變後，把累積角度歸一，不播動畫
    state.rotation = ((state.rotation % 360) + 360) % 360;
    setRotation(state.rotation, 0);
  }

  function renderTypePanel() {
    const list = types.all();
    el.typeCount.textContent = list.length + ' / ' + cfg.maxTypes;
    const canRemove = list.length > cfg.minTypes;
    el.typeList.innerHTML = list.map(t =>
      '<li class="type-item">' +
        '<img class="type-item__icon" src="' + esc(t.icon) + '" alt="" width="32" height="32">' +
        '<span class="type-item__name">' + esc(t.name) + '</span>' +
        '<button type="button" class="type-item__del" data-del="' + esc(t.id) + '"' +
          (canRemove && !state.spinning ? '' : ' disabled') +
          ' aria-label="刪除 ' + esc(t.name) + '" title="' + (canRemove ? '刪除' : '至少要留 ' + cfg.minTypes + ' 個') + '">✕</button>' +
      '</li>'
    ).join('');
    // 滿 16 個時按鈕不停用，讓按下去能看到「最多 16 個」的提示
    el.addBtn.disabled = state.spinning;
    el.addBtn.classList.toggle('is-full', list.length >= cfg.maxTypes);
    el.addInput.disabled = state.spinning;
    el.resetBtn.disabled = state.spinning;
  }

  function flash(msg, kind) {
    el.typeMsg.textContent = msg || '';
    el.typeMsg.className = 'type-msg' + (kind ? ' type-msg--' + kind : '');
  }

  function renderHome() {
    redrawWheel();
    renderTypePanel();
  }

  function spin() {
    if (state.spinning) return;
    const list = types.all();
    if (list.length < 2) return;
    state.spinning = true;
    el.spinBtn.disabled = true;
    el.wheelStage.classList.add('is-spinning');
    renderTypePanel();
    flash('');

    const p = wheel.plan(list.length, state.rotation, { minTurns: cfg.minTurns, maxTurns: cfg.maxTurns });
    state.pending = list[p.index];
    state.rotation = p.targetDeg;
    const ms = reducedMotion() ? cfg.reducedSpinMs : cfg.spinMs;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.canvas.removeEventListener('transitionend', onEnd);
      clearTimeout(timer);
      state.spinning = false;
      el.wheelStage.classList.remove('is-spinning');
      el.spinBtn.disabled = false;
      renderTypePanel();
      showResult(state.pending);
    };
    const onEnd = e => { if (e.propertyName === 'transform') finish(); };
    el.canvas.addEventListener('transitionend', onEnd);
    const timer = setTimeout(finish, ms + 400); // 保險：transitionend 沒觸發也會結束

    // 下一幀再設定終點角度，確保 transition 生效
    requestAnimationFrame(() => requestAnimationFrame(() => setRotation(p.targetDeg, ms)));
  }

  /* ---------- 結果視窗 ---------- */

  function showResult(type) {
    if (!type) return;
    state.lastFocus = document.activeElement;
    el.resultIcon.src = type.icon;
    el.resultName.textContent = type.name;
    el.dialog.hidden = false;
    document.body.classList.add('has-dialog');
    el.confirmBtn.focus();
  }

  function hideResult() {
    el.dialog.hidden = true;
    document.body.classList.remove('has-dialog');
  }

  function confirmResult() {
    const t = state.pending;
    hideResult();
    if (t) location.hash = '#/list/' + encodeURIComponent(t.id);
  }

  function reroll() {
    hideResult();
    spin();
  }

  /* ---------- 列表頁 ---------- */

  function renderList(typeId) {
    const t = types.get(typeId);
    state.lastPickId = null;
    el.listTitleIcon.hidden = !t;
    el.randomBtn.disabled = true;

    if (!t) {
      el.listTitle.textContent = '找不到這個類型';
      el.listSummary.textContent = '';
      el.cards.innerHTML = '';
      el.empty.hidden = false;
      el.empty.innerHTML =
        '<p>這個類型已經不在轉盤上了（可能被刪除）。</p>' +
        '<a class="btn" href="#/">回轉盤</a>';
      return;
    }

    el.listTitle.textContent = t.name;
    el.listTitleIcon.src = t.icon;
    document.title = t.name + '｜美食轉盤';

    const items = listing.nearby(t.id);
    if (items.length === 0) {
      el.cards.innerHTML = '';
      el.listSummary.textContent = '';
      el.empty.hidden = false;
      const hasAny = (FoodWheel.restaurants || []).some(r => (r.typeIds || []).indexOf(t.id) >= 0);
      const msg = (t.builtin || hasAny)
        ? '起點 ' + cfg.radiusKm + ' 公里內找不到「' + esc(t.name) + '」的店。'
        : '這個類型還沒有收錄餐廳。';
      el.empty.innerHTML =
        '<img class="empty__crab" src="assets/crab.png" alt="" width="96" height="96">' +
        '<p>' + msg + '</p>' +
        '<a class="btn" href="' + esc(geo.mapsSearchUrl(t.name)) + '" target="_blank" rel="noopener noreferrer">用 Google 地圖搜尋「' + esc(t.name) + '」</a>';
      return;
    }

    el.empty.hidden = true;
    el.empty.innerHTML = '';
    el.listSummary.textContent = '共 ' + items.length + ' 間 · 由近到遠 · 直線距離';
    el.cards.innerHTML = items.map((it, i) => listing.cardHtml(it, i + 1)).join('');
    el.randomBtn.disabled = false;
  }

  function randomPick() {
    const cards = Array.from(el.cards.querySelectorAll('.card'));
    if (cards.length === 0) return;
    let pool = cards;
    if (cards.length > 1 && state.lastPickId) pool = cards.filter(c => c.dataset.id !== state.lastPickId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    cards.forEach(c => c.classList.remove('is-picked'));
    // 重新觸發動畫
    void pick.offsetWidth;
    pick.classList.add('is-picked');
    state.lastPickId = pick.dataset.id;
    pick.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    el.pickMsg.textContent = '就吃這間：' + pick.querySelector('.card__name').textContent;
  }

  /* ---------- 路由 ---------- */

  function route() {
    const h = location.hash || '#/';
    const m = h.match(/^#\/list\/([^/?#]+)/);
    hideResult();
    if (m) {
      el.home.hidden = true;
      el.list.hidden = false;
      el.pickMsg.textContent = '';
      renderList(decodeURIComponent(m[1]));
      window.scrollTo(0, 0);
    } else {
      el.list.hidden = true;
      el.home.hidden = false;
      document.title = '美食轉盤｜西子灣今天吃什麼';
      renderHome();
    }
  }

  /* ---------- 事件 ---------- */

  function bind() {
    el.spinBtn.addEventListener('click', spin);
    el.confirmBtn.addEventListener('click', confirmResult);
    el.rerollBtn.addEventListener('click', reroll);
    el.dialog.addEventListener('keydown', e => {
      if (e.key === 'Escape') { hideResult(); if (state.lastFocus) state.lastFocus.focus(); }
      if (e.key === 'Tab') { // 焦點留在視窗內
        const f = [el.confirmBtn, el.rerollBtn];
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
      }
    });

    el.addForm.addEventListener('submit', e => {
      e.preventDefault();
      if (state.spinning) return;
      const res = types.add(el.addInput.value);
      if (!res.ok) { flash(res.error, 'error'); return; }
      el.addInput.value = '';
      flash('已新增「' + res.type.name + '」', 'ok');
      renderHome();
    });

    el.typeList.addEventListener('click', e => {
      const btn = e.target.closest('[data-del]');
      if (!btn || state.spinning) return;
      const t = types.get(btn.dataset.del);
      const res = types.remove(btn.dataset.del);
      if (!res.ok) { flash(res.error, 'error'); return; }
      flash('已刪除「' + (t ? t.name : '') + '」', 'ok');
      renderHome();
    });

    el.resetBtn.addEventListener('click', () => {
      if (state.spinning) return;
      types.reset();
      flash('已恢復預設 13 類', 'ok');
      renderHome();
    });

    el.backBtn.addEventListener('click', () => { location.hash = '#/'; });
    el.randomBtn.addEventListener('click', randomPick);
    window.addEventListener('hashchange', route);
  }

  function init() {
    el = {
      home: $('#view-home'), list: $('#view-list'),
      canvas: $('#wheel'), wheelStage: $('#wheel-stage'), spinBtn: $('#spin-btn'),
      typeList: $('#type-list'), typeCount: $('#type-count'), typeMsg: $('#type-msg'),
      addForm: $('#add-form'), addInput: $('#add-input'), addBtn: $('#add-btn'), resetBtn: $('#reset-btn'),
      dialog: $('#result'), resultIcon: $('#result-icon'), resultName: $('#result-name'),
      confirmBtn: $('#confirm-btn'), rerollBtn: $('#reroll-btn'),
      listTitle: $('#list-title'), listTitleIcon: $('#list-icon'), listSummary: $('#list-summary'),
      cards: $('#cards'), empty: $('#empty'), backBtn: $('#back-btn'), randomBtn: $('#random-btn'),
      pickMsg: $('#pick-msg')
    };
    el.addInput.setAttribute('placeholder', '例如：咖哩（1–' + cfg.maxNameLength + ' 字）');
    $('#origin-name').textContent = cfg.origin.name;
    $('#radius').textContent = cfg.radiusKm;

    types.load();
    bind();
    route();

    // 像素字型載入後重畫轉盤（canvas 不會自動換字型）
    if (document.fonts && document.fonts.load) {
      document.fonts.load('11px "Cubic 11"').then(() => { if (!el.home.hidden) redrawWheel(); }).catch(() => {});
    }
  }

  return { init, spin, randomPick, _state: state };
})();

document.addEventListener('DOMContentLoaded', FoodWheel.main.init);
