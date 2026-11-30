/*
 * 餐廳資料（靜態檔，不串 API）
 *
 * 來源：Google 地點搜尋（店名、座標、place ID、價位等級，以西子灣隧道為中心 5 公里內）；
 *       每人均消對照 iFoodie 鹽埕區、鼓山區列表頁。查證日期：（填入）
 * 價格與營業狀況會過時，以現場為準。
 *
 * 欄位：
 *   id          string    英文短代號，例如 'r001'
 *   name        string    店名
 *   typeIds     string[]  所屬類型 id（見 default-types.js），可多個
 *   district    string    行政區
 *   lat, lng    number    座標（Google 地點資料）
 *   placeId     string    Google 地點 ID；沒有就留空字串，連結改用店名搜尋
 *   priceMin    number?   每人平均消費（NT$）；查不到就省略或填 null
 *   priceMax    number?
 *   priceNote   string    「iFoodie 均消」或 Google 價位等級（平價／中等／偏高／高價）
 *
 * 範例：
 *   { id: 'r001', name: '店名', typeIds: ['ramen'], district: '鹽埕區',
 *     lat: 22.6256, lng: 120.2814, placeId: 'ChIJ...',
 *     priceMin: 320, priceMax: 320, priceNote: 'iFoodie 均消' },
 *
 * 目前是空的：上一輪的 168 筆資料不在這次的工作區裡，請把那份檔案的陣列內容貼進來。
 */
window.FoodWheel = window.FoodWheel || {};

FoodWheel.restaurants = [
];
