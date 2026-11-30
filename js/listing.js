/* 依類型篩選、算距離、排序、產生卡片 HTML */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.listing = (function () {
  const cfg = FoodWheel.config;
  const geo = FoodWheel.geo;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // 篩 5 公里內並由近到遠排序；距離相同依店名
  function nearby(typeId, data) {
    const src = data || FoodWheel.restaurants || [];
    return src
      .filter(r => Array.isArray(r.typeIds) && r.typeIds.indexOf(typeId) >= 0 &&
                   typeof r.lat === 'number' && typeof r.lng === 'number')
      .map(r => ({ r: r, km: geo.haversineKm(cfg.origin, r) }))
      .filter(x => x.km <= cfg.radiusKm)
      .sort((a, b) => (a.km - b.km) || a.r.name.localeCompare(b.r.name, 'zh-Hant'));
  }

  function cardHtml(item, rank) {
    const r = item.r;
    const price = geo.formatPrice(r);
    const priceNote = price.note ? '<span class="card__note">（' + esc(price.note) + '）</span>' : '';
    return '' +
      '<li class="card" id="card-' + esc(r.id) + '" data-id="' + esc(r.id) + '">' +
        '<span class="card__rank">' + rank + '</span>' +
        '<div class="card__body">' +
          '<h3 class="card__name">' + esc(r.name) + '</h3>' +
          '<dl class="card__meta">' +
            '<div><dt>區域</dt><dd>' + esc(r.district || '未提供') + '</dd></div>' +
            '<div><dt>直線距離</dt><dd>' + geo.formatDistance(item.km) + '</dd></div>' +
            '<div><dt>每人平均</dt><dd' + (price.missing ? ' class="is-missing"' : '') + '>' +
              esc(price.text) + priceNote + '</dd></div>' +
          '</dl>' +
        '</div>' +
        '<a class="btn btn--small card__map" href="' + esc(geo.mapsPlaceUrl(r)) +
          '" target="_blank" rel="noopener noreferrer">在 Google 地圖查看</a>' +
      '</li>';
  }

  return { nearby, cardHtml, esc };
})();
