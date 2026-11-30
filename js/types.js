/* 類型狀態：新增／刪除／重設，存在 localStorage（只存類型） */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.types = (function () {
  const cfg = FoodWheel.config;
  const STAR = 'assets/star.png';
  let list = [];

  function clone(arr) { return arr.map(t => Object.assign({}, t)); }
  function defaults() { return clone(FoodWheel.defaultTypes); }

  function isValidList(arr) {
    return Array.isArray(arr) &&
      arr.length >= cfg.minTypes && arr.length <= cfg.maxTypes &&
      arr.every(t => t && typeof t.id === 'string' && typeof t.name === 'string' && t.name.trim());
  }

  function save() {
    try {
      localStorage.setItem(cfg.storageKey, JSON.stringify(list));
      return true;
    } catch (e) {
      return false; // 瀏覽器擋儲存時照樣運作，只是不會記住
    }
  }

  function load() {
    let parsed = null;
    try {
      const raw = localStorage.getItem(cfg.storageKey);
      if (raw) parsed = JSON.parse(raw);
    } catch (e) {
      parsed = null;
    }
    list = isValidList(parsed) ? parsed.map(t => ({
      id: t.id, name: t.name, icon: t.icon || STAR, builtin: !!t.builtin
    })) : defaults();
    return all();
  }

  function all() { return clone(list); }
  function get(id) { return list.find(t => t.id === id) || null; }

  function newId() {
    let id;
    do { id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
    while (get(id));
    return id;
  }

  // 回傳 { ok, error?, type? }
  function add(rawName) {
    const name = String(rawName == null ? '' : rawName).trim();
    const len = Array.from(name).length;
    if (len < 1) return { ok: false, error: '請輸入類型名稱' };
    if (len > cfg.maxNameLength) return { ok: false, error: '名稱最多 ' + cfg.maxNameLength + ' 個字' };
    if (list.length >= cfg.maxTypes) return { ok: false, error: '最多 ' + cfg.maxTypes + ' 個類型' };
    const lower = name.toLowerCase();
    if (list.some(t => t.name.toLowerCase() === lower)) return { ok: false, error: '「' + name + '」已經在轉盤上了' };
    const type = { id: newId(), name: name, icon: STAR, builtin: false };
    list.push(type);
    save();
    return { ok: true, type: Object.assign({}, type) };
  }

  function remove(id) {
    if (list.length <= cfg.minTypes) return { ok: false, error: '至少要留 ' + cfg.minTypes + ' 個類型' };
    const i = list.findIndex(t => t.id === id);
    if (i < 0) return { ok: false, error: '找不到這個類型' };
    list.splice(i, 1);
    save();
    return { ok: true };
  }

  function reset() {
    list = defaults();
    save();
    return all();
  }

  return { load, all, get, add, remove, reset };
})();
