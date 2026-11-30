/* 美食轉盤：所有可調常數集中在這裡 */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.config = {
  // 起點：西子灣隧道（Wikipedia 標記點；換成實際洞口座標只改這裡）
  origin: { lat: 22.624389, lng: 120.269472, name: '西子灣隧道（臨海二路端）' },
  radiusKm: 5,
  minTypes: 2,
  maxTypes: 16,
  maxNameLength: 8,
  storageKey: 'foodwheel.types.v2',
  spinMs: 4000,          // 一般轉動時間
  reducedSpinMs: 500,    // prefers-reduced-motion 時
  minTurns: 5,
  maxTurns: 7
};
