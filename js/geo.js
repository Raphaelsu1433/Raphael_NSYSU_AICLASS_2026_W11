/* 距離計算、格式化、價格、Google 地圖連結 */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.geo = (function () {
  function haversineKm(a, b) {
    const R = 6371;
    const rad = d => d * Math.PI / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 +
              Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  // 不到 1 公里顯示公尺（取到 10 公尺），其餘一位小數公里
  function formatDistance(km) {
    if (km < 1) {
      const m = Math.round(km * 100) * 10;
      return m + ' 公尺';
    }
    return km.toFixed(1) + ' 公里';
  }

  function hasNum(v) { return typeof v === 'number' && isFinite(v); }

  function formatPrice(r) {
    const lo = hasNum(r.priceMin) ? r.priceMin : null;
    const hi = hasNum(r.priceMax) ? r.priceMax : null;
    let text;
    if (lo === null && hi === null) text = '未提供';
    else if (lo !== null && hi !== null && lo !== hi) text = 'NT$' + lo + '–' + hi;
    else text = 'NT$' + (lo !== null ? lo : hi);
    const note = r.priceNote ? r.priceNote : '';
    return { text: text, note: note, missing: lo === null && hi === null };
  }

  function mapsPlaceUrl(r) {
    const u = 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(r.name + ' 高雄');
    return r.placeId ? u + '&query_place_id=' + encodeURIComponent(r.placeId) : u;
  }

  function mapsSearchUrl(keyword) {
    return 'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(keyword + ' 西子灣');
  }

  return { haversineKm, formatDistance, formatPrice, mapsPlaceUrl, mapsSearchUrl };
})();
