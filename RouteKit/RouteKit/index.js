/* =========================================================
   RouteKit – логіка магазину
   Сторінки (hash-роутер): #/  #/product/ID  #/kit/ID  #/cart
   #/checkout  #/login  #/orders  #/admin  #/admin/edit/ID
   Дані зберігаються в localStorage браузера.
   ========================================================= */
(function () {
"use strict";

/* ---------- Сховище ---------- */
var store = {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- Довідники ---------- */
var C = ["Рюкзаки та сумки", "Намети та спальники", "Термоси та посуд", "Ліхтарі та лампи", "Каремати", "Зарядки", "Аксесуари для кемпінгу"];
var TRIPS = { k: "Кемпінг", g: "Похід у гори", s: "Коротка подорож" };
var BG = ["#dfeee4", "#fde7d3", "#e3ecf6", "#fdf2c9", "#e9e4f4", "#dff3f1", "#f3e4df"];
var ACCOUNTS = {
  user:  { pass: "user",  role: "user",  name: "Користувач" },
  admin: { pass: "admin", role: "admin", name: "Адміністратор" }
};
var PROMOS = { ROUTE10: 10, CAMP5: 5 };
var FREE_FROM = 3000;

/* [категорія, роль, типи подорожей, емодзі, назва, ціна] */
var RAW = [
[0,"bp","s","🎒","Рюкзак міський 25 л",790],[0,"bp","sg","🎒","Рюкзак туристичний 35 л",1190],[0,"bp","kg","🎒","Рюкзак туристичний 50 л",1890],[0,"bp","kg","🎒","Рюкзак трекінговий 65 л",2790],[0,"","","👜","Сумка для подорожей 40 л",890],[0,"","","🧳","Баул 60 л",1350],[0,"","","👝","Гермомішок 20 л",420],
[1,"tent","kg","⛺","Намет 2–3-місний базовий",1790],[1,"tent","k","⛺","Намет кемпінговий 3-місний",3290],[1,"tent","g","⛺","Намет легкий для гір",3490],[1,"bag","k","🛌","Спальник літній",790],[1,"bag","kg","🛌","Спальник демісезонний",1190],[1,"bag","kg","🛌","Спальник зимовий −15 °C",1990],[1,"bag","g","🛌","Спальник пуховий ультралегкий",2990],
[2,"th","s","🍵","Термос 0,5 л",450],[2,"th","kgs","🍵","Термос 1 л",650],[2,"th","kg","🍵","Термос 1,5 л сталевий",890],[2,"dish","kg","🍽️","Набір туристичного посуду",420],[2,"dish","kg","🍲","Казан з кришкою 2 л",780],[2,"dish","g","🍽️","Титановий набір посуду",1190],[2,"","","🫖","Чайник туристичний 0,9 л + 2 кружки",690],[2,"","","☕","Термокружки зі сталі, 2 шт.",540],[2,"","","🍳","Кемпінгова кухня: великий набір",2190],[2,"","","🥤","Пляшка для води 750 мл",290],[2,"","","🍴","Складана ложка-виделка",120],
[3,"head","kgs","🔦","Налобний ліхтар",350],[3,"head","kgs","🔦","Налобний ліхтар із зарядкою",590],[3,"head","g","🔦","Налобний ліхтар преміум",990],[3,"lamp","k","💡","Кемпінгова лампа",480],[3,"lamp","k","💡","Акумуляторна лампа",780],[3,"lamp","k","💡","Лампа із сонячною панеллю",1190],[3,"","","🔦","Ручний ліхтар",320],
[4,"mat","kg","🧘","Каремат туристичний",390],[4,"mat","kg","🧘","Самонадувний килимок",1290],[4,"mat","kg","🧘","Надувний килимок",1790],[4,"mat","s","🧺","Килимок для пікніка",350],
[5,"pb","kgs","🔋","Powerbank 10 000 мАг",650],[5,"pb","kgs","🔋","Powerbank 20 000 мАг",980],[5,"pb","kgs","🔋","Powerbank 30 000 мАг",1490],[5,"pb","kg","☀️","Powerbank із сонячною панеллю",1290],[5,"","","🔌","Кабель 3-в-1",190],
[6,"st","kg","🔥","Газовий пальник із балоном",560],[6,"st","kg","🔥","Туристична плита",1290],[6,"","","⛽","Газовий балон 230 г",240],[6,"x","kgs","🩹","Аптечка туристична",480],[6,"x","kgs","🌧️","Дощовик",290],[6,"x","kg","🧰","Мультитул",520],[6,"x","k","🪑","Складний стілець",790],[6,"x","k","🛏️","Гамак",690],[6,"","","🪢","Паракорд 30 м",120],[6,"x","kg","🧭","Компас туристичний",340]
];
/* id товару -> номер реального фото в img/pN.jpg (решта – згенеровані img/gen/gID.svg) */
var PHOTO = {2:3,3:4,4:1,5:5,6:2,8:6,9:8,10:7,12:13,13:11,14:9,17:15,18:17,19:18,20:20,21:19,22:16,23:14,33:10,35:12};

/* Реальні фото з вільними ліцензіями: id -> [пряме посилання, сторінка джерела, сайт, ліцензія] */
var REMOTE = {
  1: ["https://commons.wikimedia.org/wiki/Special:FilePath/02-QWSTION-ZIP-PACK-LIMESTONE-FRONT.jpg?width=640", "https://commons.wikimedia.org/wiki/File:02-QWSTION-ZIP-PACK-LIMESTONE-FRONT.jpg", "Wikimedia Commons", "CC BY-SA 4.0"],
  11: ["https://commons.wikimedia.org/wiki/Special:FilePath/Compactsleepingbag.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Compactsleepingbag.jpg", "Wikimedia Commons", "Public domain"],
  15: ["https://cdn.pixabay.com/photo/2022/07/06/15/08/housewares-7305310_640.jpg", "https://pixabay.com/photos/housewares-sport-daily-life-health-7305310/", "Pixabay", "Pixabay Content License"],
  16: ["https://cdn.pixabay.com/photo/2015/02/06/11/17/coffee-break-625963_640.jpg", "https://pixabay.com/photos/coffee-thermos-cup-625963/", "Pixabay", "Pixabay Content License"],
  24: ["https://cdn.pixabay.com/photo/2016/01/15/05/58/tumbler-1141198_640.jpg", "https://pixabay.com/photos/tumbler-milk-camping-1141198/", "Pixabay", "Pixabay Content License"],
  25: ["https://commons.wikimedia.org/wiki/Special:FilePath/Spork_(50092710461).jpg?width=640", "https://commons.wikimedia.org/wiki/File:Spork_(50092710461).jpg", "Wikimedia Commons", "CC BY 2.0"],
  26: ["https://cdn.pixabay.com/photo/2019/08/13/13/10/light-4403435_640.jpg", "https://pixabay.com/photos/lamp-lights-light-a-flashlight-4403435/", "Pixabay", "Pixabay Content License"],
  27: ["https://cdn.pixabay.com/photo/2017/04/04/17/19/headlamp-2202248_640.jpg", "https://pixabay.com/photos/headlamp-led-light-technology-lamp-2202248/", "Pixabay", "Pixabay Content License"],
  28: ["https://cdn.pixabay.com/photo/2013/09/22/17/26/headlamp-185026_640.jpg", "https://pixabay.com/photos/headlamp-mobile-mains-independent-185026/", "Pixabay", "Pixabay Content License"],
  29: ["https://commons.wikimedia.org/wiki/Special:FilePath/Streamlight_LED_Camping_Lantern_-_The_Siege_(41339394074).jpg?width=640", "https://commons.wikimedia.org/wiki/File:Streamlight_LED_Camping_Lantern_-_The_Siege_(41339394074).jpg", "Wikimedia Commons", "CC BY 2.0"],
  31: ["https://commons.wikimedia.org/wiki/Special:FilePath/Solaru_lantaru.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Solaru_lantaru.jpg", "Wikimedia Commons", "CC BY-SA 3.0"],
  32: ["https://commons.wikimedia.org/wiki/Special:FilePath/0flashlight.jpg?width=640", "https://commons.wikimedia.org/wiki/File:0flashlight.jpg", "Wikimedia Commons", "CC BY-SA 4.0"],
  34: ["https://commons.wikimedia.org/wiki/Special:FilePath/Self-inflating_mat.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Self-inflating_mat.jpg", "Wikimedia Commons", "CC BY 3.0"],
  37: ["https://cdn.pixabay.com/photo/2015/11/18/17/54/battery-1049664_640.jpg", "https://pixabay.com/photos/battery-pack-charger-mobile-1049664/", "Pixabay", "Pixabay Content License"],
  38: ["https://commons.wikimedia.org/wiki/Special:FilePath/Portable_power_bank.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Portable_power_bank.jpg", "Wikimedia Commons", "CC BY-SA 4.0"],
  39: ["https://images.pexels.com/photos/3921704/pexels-photo-3921704.jpeg?auto=compress&cs=tinysrgb&w=640", "https://www.pexels.com/photo/photo-of-black-power-bank-3921704/", "Pexels", "Pexels License"],
  40: ["https://images.pexels.com/photos/518530/pexels-photo-518530.jpeg?auto=compress&cs=tinysrgb&w=640", "https://www.pexels.com/photo/black-solar-power-bank-on-brown-surface-518530/", "Pexels", "Pexels License"],
  41: ["https://images.pexels.com/photos/34338614/pexels-photo-34338614.jpeg?auto=compress&cs=tinysrgb&w=640", "https://www.pexels.com/photo/modern-power-bank-and-multi-connector-cable-on-grey-surface-34338614/", "Pexels", "Pexels License"],
  42: ["https://images.pexels.com/photos/19715432/pexels-photo-19715432.jpeg?auto=compress&cs=tinysrgb&w=640", "https://www.pexels.com/photo/a-burner-outdoors-19715432/", "Pexels", "Pexels License"],
  43: ["https://commons.wikimedia.org/wiki/Special:FilePath/Butane_camp_stove.JPG?width=640", "https://commons.wikimedia.org/wiki/File:Butane_camp_stove.JPG", "Wikimedia Commons", "CC BY-SA 4.0"],
  44: ["https://commons.wikimedia.org/wiki/Special:FilePath/Disposable_Campingaz_canister.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Disposable_Campingaz_canister.jpg", "Wikimedia Commons", "CC BY-SA 4.0"],
  45: ["https://cdn.pixabay.com/photo/2019/09/27/07/29/first-aid-4507747_640.jpg", "https://pixabay.com/photos/first-aid-emergency-help-medical-4507747/", "Pixabay", "Pixabay Content License"],
  46: ["https://commons.wikimedia.org/wiki/Special:FilePath/Swiss_alpenflage_poncho_(15881259685).jpg?width=640", "https://commons.wikimedia.org/wiki/File:Swiss_alpenflage_poncho_(15881259685).jpg", "Wikimedia Commons", "CC BY 2.0"],
  47: ["https://commons.wikimedia.org/wiki/Special:FilePath/Stainless_2CR_Multi-tool.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Stainless_2CR_Multi-tool.jpg", "Wikimedia Commons", "CC BY-SA 4.0"],
  48: ["https://cdn.pixabay.com/photo/2015/03/06/17/11/black-661967_640.jpg", "https://pixabay.com/photos/black-white-cheap-661967/", "Pixabay", "Pixabay Content License"],
  50: ["https://commons.wikimedia.org/wiki/Special:FilePath/Paracord-Commercial-Type-III.jpg?width=640", "https://commons.wikimedia.org/wiki/File:Paracord-Commercial-Type-III.jpg", "Wikimedia Commons", "CC BY-SA 2.5"],
  51: ["https://cdn.pixabay.com/photo/2019/07/23/08/05/compass-4356900_640.jpg", "https://pixabay.com/photos/compass-directions-north-south-4356900/", "Pixabay", "Pixabay Content License"]
};

/* Описи за типом товару */
var DESC = {
  bp:   ["Зручний рюкзак з анатомічною спинкою, регульованими лямками та поясним ременем. Тканина з водовідштовхувальним просоченням не боїться дощу та бруду.", ["Анатомічна спинка з вентиляцією","Регульовані лямки та поясний ремінь","Багато кишень для дрібниць","Посилені шви та фурнітура"]],
  tent: ["Надійний намет, який ставиться за кілька хвилин. Двошаровий тент захищає від дощу й вітру, а москітна сітка – від комах.", ["Водостійкість тенту від 3000 мм","Алюмінієві або склопластикові дуги","Москітна сітка на вході","Чохол для зберігання в комплекті"]],
  bag:  ["Теплий і компактний спальник із м'яким наповнювачем. Двостороння блискавка дозволяє з'єднати два спальники в один.", ["Компресійний мішок у комплекті","Капюшон із затяжкою","Двостороння блискавка","Легко пратиметься після походу"]],
  th:   ["Сталевий термос із подвійними стінками та вакуумною ізоляцією. Тримає температуру напою до 24 годин.", ["Нержавіюча харчова сталь","Герметична кришка-чашка","Не пропускає запахів","Міцний ударостійкий корпус"]],
  dish: ["Легкий туристичний посуд, який складається один в одного і займає мінімум місця в рюкзаку.", ["Складні ручки","Підходить для пальника та вогнища","Легко миється","Чохол для перенесення"]],
  head: ["Налобний ліхтар залишає руки вільними. Кілька режимів світла, зокрема червоний для нічного бачення.", ["Регульований еластичний ремінь","Кілька режимів яскравості","Захист від бризок","Поворотна голова ліхтаря"]],
  lamp: ["Кемпінгова лампа рівномірно освітлює намет або стіл. Гачок дозволяє підвісити її будь-де.", ["М'яке розсіяне світло","Гачок для підвішування","Кілька режимів яскравості","Довгий час роботи"]],
  mat:  ["Килимок ізолює від холодної землі й робить сон у наметі набагато комфортнішим.", ["Тепла ізоляція від землі","Легкий і компактний","Стійкий до проколів","Ремінці для кріплення до рюкзака"]],
  pb:   ["Портативний акумулятор, щоб телефон і ліхтар не сіли в найцікавіший момент подорожі.", ["Швидка зарядка","Два виходи USB","Індикатор заряду","Захист від перегріву"]],
  st:   ["Компактне обладнання для приготування гарячої їжі будь-де: на привалі, у кемпінгу чи на вершині.", ["П'єзопідпал","Регулювання полум'я","Стійка опора для посуду","Кейс для перенесення"]],
  x:    ["Корисний аксесуар, без якого не обходиться жодна поїздка на природу.", ["Компактний","Надійні матеріали","Перевірено в походах","Гарантія 12 місяців"]],
  def:  ["Якісний товар для подорожей і активного відпочинку від RouteKit.", ["Надійні матеріали","Компактний розмір","Гарантія 12 місяців","Швидка доставка"]]
};

function makeDefaults() {
  return RAW.map(function (r, i) {
    var id = i + 1, d = DESC[r[1]] || DESC.def;
    return {
      id: id, cat: r[0], role: r[1], trips: r[2], emoji: r[3], name: r[4], price: r[5],
      old: id % 5 === 0 ? Math.round(r[5] * 1.2 / 10) * 10 : 0,
      stock: 4 + (id * 7) % 19,
      img: PHOTO[id] ? "img/p" + PHOTO[id] + ".jpg" : "img/gen/g" + id + ".svg",
      fit: id === 20 ? "k" : "",
      desc: d[0], feats: d[1].slice()
    };
  });
}

/* Готові набори: склад – id товарів */
var KITS = [
  { id: "k1", tag: "Популярне", name: "Набір для кемпінгу", price: 6490, img: "img/p6.jpg", items: [8, 11, 33, 29, 26, 16, 18],
    desc: "Усе для комфортного відпочинку з наметом на 2–3 людей: житло, сон, світло й гарячий чай." },
  { id: "k2", tag: "Для гір", name: "Набір для походу в гори", price: 5290, img: "img/p11.jpg", items: [3, 12, 33, 26, 16, 37],
    desc: "Легкий набір для багатоденного походу: великий рюкзак, теплий спальник і світло." },
  { id: "k3", tag: "Вихідні", name: "Набір для короткої подорожі", price: 2190, img: "img/p8.jpg", items: [1, 15, 37, 26, 36],
    desc: "Мінімум ваги – максимум користі для поїздки на вихідні." }
];

/* SVG-іконки, якщо фото не завантажилося */
var ICONS = {
bp:'<rect x="28" y="26" width="44" height="58" rx="14" fill="#1f4d36"/><rect x="36" y="14" width="28" height="16" rx="8" fill="none" stroke="#1f4d36" stroke-width="5"/><rect x="34" y="52" width="32" height="22" rx="7" fill="#ff7a1a"/><path d="M28 40h44" stroke="#0f2a1c" stroke-width="3"/>',
tent:'<path d="M10 80 50 20l40 60z" fill="#ff7a1a"/><path d="M50 20 34 80h32z" fill="#c95a08"/><path d="M50 42 42 80h16z" fill="#16241c"/><path d="M6 80h88" stroke="#1f4d36" stroke-width="5" stroke-linecap="round"/>',
bag:'<rect x="14" y="36" width="72" height="30" rx="15" fill="#2f7a55"/><path d="M26 51h50" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/><circle cx="76" cy="51" r="4" fill="#ff7a1a"/>',
th:'<rect x="34" y="22" width="32" height="62" rx="10" fill="#2f7a55"/><rect x="38" y="12" width="24" height="12" rx="4" fill="#ff7a1a"/><rect x="34" y="44" width="32" height="8" fill="#fff" opacity=".5"/>',
dish:'<path d="M20 44h60v26a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14z" fill="#2f7a55"/><rect x="14" y="40" width="72" height="8" rx="4" fill="#1f4d36"/><path d="M30 34c4-8 8 0 12-8M54 34c4-8 8 0 12-8" stroke="#ff7a1a" stroke-width="4" fill="none" stroke-linecap="round"/>',
head:'<rect x="10" y="38" width="80" height="12" rx="6" fill="#1f4d36"/><rect x="32" y="26" width="36" height="30" rx="10" fill="#ff7a1a"/><circle cx="50" cy="41" r="9" fill="#fff6c8"/><path d="M50 62l-16 22M50 62v24M50 62l16 22" stroke="#ffd25a" stroke-width="3" stroke-linecap="round"/>',
lamp:'<path d="M38 24h24l8 10H30z" fill="#1f4d36"/><rect x="32" y="34" width="36" height="44" rx="8" fill="#ffd25a"/><rect x="28" y="78" width="44" height="8" rx="4" fill="#1f4d36"/><path d="M42 20c0-10 16-10 16 0" stroke="#1f4d36" stroke-width="4" fill="none"/>',
mat:'<rect x="14" y="44" width="62" height="26" rx="6" fill="#2f7a55"/><circle cx="76" cy="57" r="19" fill="#ff7a1a"/><circle cx="76" cy="57" r="8" fill="#c95a08"/>',
pb:'<rect x="30" y="16" width="40" height="68" rx="9" fill="#16241c"/><path d="M54 30 42 54h10l-4 18 14-26H52z" fill="#ffd25a"/>',
st:'<rect x="30" y="56" width="40" height="26" rx="6" fill="#2f7a55"/><rect x="38" y="48" width="24" height="10" fill="#1f4d36"/><path d="M50 12c14 14 10 22 0 30-10-8-14-16 0-30z" fill="#ff7a1a"/><path d="M50 26c6 6 5 10 0 14-5-4-6-8 0-14z" fill="#ffd25a"/>',
x:'<circle cx="50" cy="50" r="32" fill="#fff" stroke="#1f4d36" stroke-width="6"/><path d="M50 22l9 28-9 28-9-28z" fill="#ff7a1a"/><circle cx="50" cy="50" r="4" fill="#16241c"/>'
};

/* ---------- Іконки (лінійні, у стилі Lucide, ISC License) ---------- */
var IC = {
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  tent: '<path d="M3.5 21 14 3M20.5 21 10 3M15.5 21 12 15l-3.5 6M2 21h20"/>',
  mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  backpack: '<path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 10h8M8 18h8M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.8 5.4a2 2 0 0 1-1.27 1.27l-5.41 1.8 1.8-5.4a2 2 0 0 1 1.27-1.28z"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  headset: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  undo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  box: '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12M3.29 7 12 12l8.71-5M7.5 4.27l9 5.15"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .71-1.53l7-6a2 2 0 0 1 2.58 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  card: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  repeat: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  edit: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
  mat: '<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v8M11 8v8M15 8v8"/>',
  cup: '<path d="M10 2v2M14 2v2M6 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7"/>',
  flashlight: '<path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z"/><path d="M6 6h12M12 12v2"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
  battery: '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M10 9l-2 3h4l-2 3"/>',
  aid: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2c0 1.1.9 2 2 2h5v5c0 1.1.9 2 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2z"/>',
  rain: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24M16 14v6M8 14v6M12 16v6"/>',
  tool: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z"/>',
  chair: '<path d="M7 18v-6a5 5 0 1 1 10 0v6M5 21a1 1 0 0 0 1-1v-2h12v2a1 1 0 0 0 1 1M2 12h3M19 12h3"/>',
  sparkles: '<path d="M9.94 14.06 8 20l-1.94-5.94L0 12l6.06-1.94L8 4l1.94 6.06L16 12z" transform="translate(4 -1) scale(.8)"/><path d="M19 3v4M17 5h4"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>'
};
function ic(n, cls) { return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || IC.compass) + "</svg>"; }
var ROLE_IC = { bp: "backpack", tent: "tent", bag: "bed", mat: "mat", th: "cup", dish: "utensils", head: "flashlight", lamp: "bulb", pb: "battery", st: "flame", x: "compass" };
var CAT_IC = ["backpack", "tent", "cup", "flashlight", "mat", "battery", "compass"];
function pic(p) {
  if (/Аптечка/.test(p.name)) return ic("aid"); if (/Дощовик/.test(p.name)) return ic("rain");
  if (/Мультитул/.test(p.name)) return ic("tool"); if (/стілець/.test(p.name)) return ic("chair");
  return ic(ROLE_IC[p.role] || CAT_IC[p.cat] || "compass");
}
/* статичні іконки в HTML: <i data-ic="name"></i> */
function hydrateIcons(root) { [].forEach.call((root || document).querySelectorAll("i[data-ic]"), function (el) { el.outerHTML = ic(el.getAttribute("data-ic"), el.className); }); }

/* ---------- Стан ---------- */
var products = store.get("rk_products", null) || makeDefaults();
var cart = store.get("rk_cart", {});
var user = store.get("rk_user", null);
var orders = store.get("rk_orders", []);
var promo = store.get("rk_promo", "");
var catFilter = -1, query = "", sortBy = "", trip = "k", lastRows = [], pendingScroll = null, lastPath = null;

function saveProducts() { store.set("rk_products", products); }
function saveCart() { store.set("rk_cart", cart); }

/* ---------- Утиліти ---------- */
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function fmt(x) { return Math.round(x).toLocaleString("uk-UA") + " ₴"; }
function byId(id) {
  if (String(id).charAt(0) === "k") { for (var i = 0; i < KITS.length; i++) if (KITS[i].id === id) return KITS[i]; return null; }
  for (var j = 0; j < products.length; j++) if (products[j].id === +id) return products[j];
  return null;
}
function icon(p) { var k = p.role || ["bp", "bag", "th", "lamp", "mat", "pb", "x"][p.cat]; return ICONS[k] || ICONS.x; }
function ph(p, extra) {
  var isKit = String(p.id).charAt(0) === "k";
  var bg = isKit ? "#dfeee4" : BG[p.cat] || "#eee";
  return '<div class="ph" style="background:' + bg + '"' + (extra || "") + '><svg viewBox="0 0 100 100">' + (isKit ? ICONS.tent : icon(p)) + "</svg>" +
    (p.img ? (function (c) { return '<img src="' + esc(c[0]) + '" data-fb="' + esc(c.slice(1).join("|")) + '" alt="' + esc(p.name) + '" loading="lazy" referrerpolicy="no-referrer" class="' + (p.fit || "") + '" onerror="rkImgErr(this)">'; })(imgChain(p.img)) : "") + "</div>";
}
/* ланцюжок джерел для згенерованих картинок: власне фото gN.jpg -> реальне фото з інтернету -> малюнок gN.svg */
function imgChain(src) {
  var m = /^img\/gen\/g(\d+)\.(svg|jpg)$/.exec(src || "");
  if (!m) return [src];
  var n = m[1], c = [];
  if (REMOTE[n]) c.push(REMOTE[n][0]); else c.push("img/gen/g" + n + ".jpg");
  c.push("img/gen/g" + n + ".svg");
  return c;
}
window.rkImgErr = function (img) {
  var rest = (img.getAttribute("data-fb") || "").split("|").filter(Boolean);
  if (!rest.length) { img.remove(); return; }
  img.setAttribute("data-fb", rest.slice(1).join("|"));
  img.src = rest[0];
};
function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
function stars(p) { var r = 4.4 + ((+String(p.id).replace("k", "")) % 6) / 10; return '<span class="rating">★★★★★ ' + r.toFixed(1) + " <span>(" + (12 + (String(p.id).length * 31 + (+String(p.id).replace("k", "")) * 7) % 90) + " відгуків)</span></span>"; }

var toastT;
function toast(t, linkText, href) {
  var e = $("toast");
  e.innerHTML = "<span>" + esc(t) + "</span>" + (linkText ? '<a href="' + href + '">' + linkText + " ›</a>" : "");
  e.classList.add("on"); clearTimeout(toastT);
  toastT = setTimeout(function () { e.classList.remove("on"); }, 2600);
}

/* ---------- Кошик ---------- */
function cartCount() { var n = 0; for (var k in cart) n += cart[k]; return n; }
function cartItems() {
  var a = [];
  for (var k in cart) { var p = byId(k); if (p) a.push({ p: p, q: cart[k] }); else delete cart[k]; }
  return a;
}
function maxQty(p) { return String(p.id).charAt(0) === "k" ? 20 : Math.max(0, +p.stock || 0); }
function setQty(id, q, silent) {
  var p = byId(id); if (!p) return;
  var max = maxQty(p);
  if (q > max) { q = max; toast("На складі лише " + max + " шт."); }
  if (q <= 0) delete cart[id]; else cart[id] = q;
  saveCart(); updateHeader(); if (!silent) refresh();
}
function addToCart(id, n) {
  var p = byId(id); if (!p) return;
  if (maxQty(p) <= 0) { toast("Немає в наявності"); return; }
  setQty(id, (cart[id] || 0) + (n || 1));
  toast("Додано: " + p.name, "До кошика", "#/cart");
  var b = $("cartBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
}
function totals(deliveryCost) {
  var items = cartItems(), sub = 0;
  items.forEach(function (x) { sub += x.p.price * x.q; });
  var pct = PROMOS[promo] || 0, disc = Math.round(sub * pct / 100), after = sub - disc;
  var del = deliveryCost != null ? deliveryCost : (after >= FREE_FROM || !items.length ? 0 : 99);
  return { items: items, sub: sub, pct: pct, disc: disc, del: del, total: after + del };
}
function qtyCtl(id, q, lg) {
  return '<div class="qty' + (lg ? " lg" : "") + '"><button data-dec="' + id + '" aria-label="Менше">−</button><span>' + q + '</span><button data-inc="' + id + '" aria-label="Більше">+</button></div>';
}

/* ---------- Шапка ---------- */
function updateHeader() {
  $("cnt").textContent = cartCount();
  var ub = $("userBtn");
  if (user) ub.innerHTML = ic("user") + "<span class=\"nm\">" + esc(user.name) + "</span>" + (user.role === "admin" ? '<span class="role">admin</span>' : "");
  else ub.innerHTML = ic("user") + '<span class="nm">Увійти</span>';
  $("navAdmin").classList.toggle("hidden", !(user && user.role === "admin"));
  $("navOrders").classList.toggle("hidden", !user);
  var path = (location.hash.slice(1) || "/").split("?")[0];
  [].forEach.call(document.querySelectorAll("#navLinks a[data-r]"), function (a) { a.classList.toggle("on", path.indexOf("/" + a.dataset.r) === 0 || (a.dataset.r === "orders" && path.indexOf("/order/") === 0)); });
}

/* ---------- Головна ---------- */
function card(p) {
  var q = cart[p.id] || 0, out = maxQty(p) <= 0;
  return '<div class="prod" data-open="' + p.id + '">' +
    (q ? '<span class="in-cart">' + ic("cart") + ' У кошику: ' + q + "</span>" : "") + ph(p) +
    '<h3>' + esc(p.name) + "</h3>" +
    '<span class="cat-l">' + (out ? '<span class="badge no">Немає в наявності</span>' : esc(C[p.cat] || "")) + "</span>" +
    '<div class="pr"><b>' + fmt(p.price) + "</b>" +
    (q ? qtyCtl(p.id, q) : '<button class="btn sm" data-add="' + p.id + '"' + (out ? " disabled" : "") + ">У кошик</button>") +
    "</div></div>";
}
function renderCatalog() {
  $("chips").innerHTML = ["Усе"].concat(C).map(function (n, i) {
    return '<button class="chip' + (i - 1 === catFilter ? " on" : "") + '" data-c="' + (i - 1) + '">' + n + "</button>";
  }).join("");
  var q = query.trim().toLowerCase();
  var list = products.filter(function (p) { return (catFilter < 0 || p.cat === catFilter) && (!q || p.name.toLowerCase().indexOf(q) > -1); });
  if (sortBy === "asc") list.sort(function (a, b) { return a.price - b.price; });
  if (sortBy === "desc") list.sort(function (a, b) { return b.price - a.price; });
  if (sortBy === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name, "uk"); });
  $("catSub").textContent = products.length + " " + plural(products.length, "товар", "товари", "товарів") + " для подорожей, туризму та кемпінгу";
  $("prods").innerHTML = list.length ? list.map(card).join("") : '<div class="empty" style="grid-column:1/-1"><div class="big">' + ic("search") + '</div>Нічого не знайдено. Спробуй інший запит.</div>';
}
function renderKits() {
  $("kitList").innerHTML = KITS.map(function (k) {
    var q = cart[k.id] || 0;
    return '<div class="kit" data-open="' + k.id + '"><span class="tag">' + k.tag + '</span><div class="kph" style="background-image:url(' + k.img + ')"></div>' +
      "<h3>" + k.name + "</h3><ul>" + k.items.slice(0, 4).map(function (id) { var p = byId(id); return p ? "<li>" + esc(p.name) + "</li>" : ""; }).join("") +
      (k.items.length > 4 ? "<li>і ще " + (k.items.length - 4) + "…</li>" : "") + "</ul>" +
      '<div class="pr"><b>' + fmt(k.price) + "</b>" + (q ? qtyCtl(k.id, q) : '<button class="btn" data-add="' + k.id + '">У кошик</button>') + "</div></div>";
  }).join("");
}
/* ---------- Автопідбір: оптимізація під бюджет ----------
   Кожен тип речі – "група" з вагою важливості для обраного типу подорожі.
   Обов'язкові групи (житло, сон, рюкзак) мають пріоритет.
   Задача рюкзака з вибором (multiple-choice knapsack) розв'язується динамічним
   програмуванням: максимум користі при сумі <= бюджету (крок 10 ₴).
   Якщо обов'язкове не влазить – дозволяється невеликий перебір (до 3%, мін. 200 ₴). */
var ROLE_NAMES = { bp: "Рюкзак", tent: "Намет", bag: "Спальник", mat: "Каремат", head: "Ліхтар", lamp: "Лампа", cook: "Пальник і посуд", th: "Термос", pb: "Powerbank" };
/* вага важливості: E – обов'язково; per – кількість на кожну людину */
var PLAN = {
  g: { bp: { w: "E", per: 1 }, tent: { w: "E" }, bag: { w: "E", per: 1 }, mat: { w: "E", per: 1 }, head: { w: 9, per: 1 }, cook: { w: 6 }, pb: { w: 5 }, th: { w: 4 },
       x: { "Аптечка": 7, "Дощовик": 6, "Компас": 3, "Мультитул": 3 } },
  k: { tent: { w: "E" }, bag: { w: "E", per: 1 }, mat: { w: "E", per: 1 }, lamp: { w: 7 }, cook: { w: 7 }, head: { w: 5, per: 1 }, th: { w: 4 }, pb: { w: 4 }, bp: { w: 3, per: 1 },
       x: { "Аптечка": 6, "Складний стілець": 4, "Дощовик": 3, "Мультитул": 3, "Гамак": 2 } },
  s: { bp: { w: "E", per: 1 }, th: { w: 6 }, pb: { w: 6 }, head: { w: 4, per: 1 }, mat: { w: 3 },
       x: { "Аптечка": 4, "Дощовик": 4 } }
};
var owned = {};      // ролі, які в людини вже є
var lastFull = 0;    // скільки коштує повний рекомендований комплект

function tentCap(p) { return /3/.test(p.name) ? 3 : 2; }
function cands(role, t) {
  return products.filter(function (p) { return p.role === role && (p.trips || "").indexOf(t) > -1 && maxQty(p) > 0; })
    .sort(function (a, b) { return a.price - b.price; });
}
/* якість у межах групи: 0 – найдешевше, 1 – найкраще */
function quality(list, i) { return list.length > 1 ? i / (list.length - 1) : 0.5; }

function buildGroups(t, n) {
  var plan = PLAN[t], groups = [];
  Object.keys(plan).forEach(function (role) {
    if (role === "x" || owned[role]) return;
    var cfg = plan[role], ess = cfg.w === "E", w = ess ? 10 : cfg.w, opts = [];
    /* користь: спершу всі рекомендовані речі (вага від 4, +200), потім решта (w*10), і лише потім якість (до 3 балів);
       для обов'язкових – лише якість, бо їхня база гарантована */
    var U = function (qy) { return ess ? 2.5 * qy : w * 10 + (w >= 4 ? 200 : 0) + 3 * qy; };
    if (role === "cook") {
      var st = cands("st", t), dish = cands("dish", t);
      st.forEach(function (s, i) {
        dish.forEach(function (d, j) {
          opts.push({ items: [{ p: s, q: 1 }, { p: d, q: 1 }], cost: s.price + d.price, u: U((quality(st, i) + quality(dish, j)) / 2) });
        });
      });
    } else {
      var list = cands(role, t);
      list.forEach(function (p, i) {
        var qy = quality(list, i);
        if (role === "head") {
          // ліхтар: перший обов'язково корисний, кожен наступний – трохи менше
          for (var c = 1; c <= n; c++) opts.push({ items: [{ p: p, q: c }], cost: p.price * c, u: U(qy) + (c - 1) * w * 4.5 });
        } else {
          var q = role === "tent" ? Math.ceil(n / tentCap(p)) : cfg.per && !(role === "mat" && t === "s") ? n : role === "th" || role === "pb" ? Math.ceil(n / 2) : 1;
          opts.push({ items: [{ p: p, q: q }], cost: p.price * q, u: U(qy) });
        }
      });
    }
    if (opts.length) groups.push({ role: role, name: ROLE_NAMES[role], ess: ess, w: w, opts: opts });
  });
  Object.keys(plan.x).forEach(function (key) {
    var p = products.filter(function (x) { return x.name.indexOf(key) === 0 && maxQty(x) > 0; })[0];
    if (p) groups.push({ role: "x" + p.id, name: p.name, ess: false, w: plan.x[key], opts: [{ items: [{ p: p, q: 1 }], cost: p.price, u: plan.x[key] * 10 + (plan.x[key] >= 4 ? 200 : 0) }] });
  });
  return groups;
}

/* динамічне програмування: найкращий набір із сумою <= limit */
function solve(groups, limit) {
  var S = 10, cap = Math.max(0, Math.floor(Math.min(limit, 300000) / S)), NEG = -1e18;
  var dp = new Float64Array(cap + 1).fill(NEG); dp[0] = 0;
  var choice = [];
  groups.forEach(function (g) {
    var nd = new Float64Array(cap + 1).fill(NEG), ch = new Int16Array(cap + 1).fill(-1);
    for (var c = 0; c <= cap; c++) {
      if (dp[c] === NEG) continue;
      if (!g.ess && dp[c] > nd[c]) { nd[c] = dp[c]; ch[c] = -1; }        // пропустити групу
      for (var k = 0; k < g.opts.length; k++) {
        var o = g.opts[k], c2 = c + Math.ceil(o.cost / S);
        if (c2 > cap) continue;
        var v = dp[c] + o.u + (g.ess ? 1000 : 0);
        if (v > nd[c2] + 1e-9) { nd[c2] = v; ch[c2] = k; }
      }
    }
    // запам'ятати, звідки прийшли
    var from = new Int32Array(cap + 1).fill(-1);
    for (var c3 = 0; c3 <= cap; c3++) {
      if (nd[c3] === NEG) continue;
      from[c3] = ch[c3] === -1 ? c3 : c3 - Math.ceil(g.opts[ch[c3]].cost / S);
    }
    choice.push({ ch: ch, from: from });
    dp = nd;
  });
  var best = -1, bv = NEG;
  for (var c4 = 0; c4 <= cap; c4++) if (dp[c4] !== NEG) { var sc = dp[c4] - c4 * 1e-6; if (sc > bv) { bv = sc; best = c4; } }
  if (best < 0) return null;
  var picked = [];
  for (var gi = groups.length - 1, cur = best; gi >= 0; gi--) {
    var k2 = choice[gi].ch[cur];
    if (k2 >= 0) picked.unshift({ g: groups[gi], o: groups[gi].opts[k2] });
    cur = choice[gi].from[cur];
  }
  return picked;
}

function pick() {
  var n = +$("ppl").value, b = Math.max(0, +$("bud").value || 0), t = trip;
  renderOwned(t);
  var groups = buildGroups(t, n), ess = groups.filter(function (g) { return g.ess; });
  var minEss = ess.reduce(function (s, g) { return s + Math.min.apply(null, g.opts.map(function (o) { return o.cost; })); }, 0);
  // повний комплект: найдешевший варіант у кожній групі вагою від 4
  lastFull = groups.reduce(function (s, g) {
    if (!g.ess && g.w < 4) return s;
    return s + Math.min.apply(null, g.opts.map(function (o) { return o.cost; }));
  }, 0);

  var tol = Math.max(200, Math.round(b * 0.03)), over = false, res;
  if (minEss <= b) res = solve(groups, b);
  else if (minEss <= b + tol) { res = solve(groups, b + tol); over = true; }
  else res = solve(groups, minEss);   // бюджету замало навіть на базу – показуємо мінімум

  var rows = [];
  (res || []).forEach(function (x) { x.o.items.forEach(function (it) { rows.push({ p: it.p, q: it.q, ess: x.g.ess }); }); });
  var total = rows.reduce(function (s, r) { return s + r.p.price * r.q; }, 0);
  var chosen = {}; (res || []).forEach(function (x) { chosen[x.g.role] = 1; });
  var missing = groups.filter(function (g) { return !chosen[g.role] && g.w >= 4; }).sort(function (a, c) { return c.w - a.w; });

  $("rows").innerHTML = rows.map(function (r) {
    return '<div class="row"><span>' + pic(r.p) + esc(r.p.name) + (r.q > 1 ? " × " + r.q : "") + (r.ess ? ' <small class="ess">база</small>' : "") + "</span><b>" + fmt(r.p.price * r.q) + "</b></div>";
  }).join("") +
  (missing.length ? '<div class="miss"><span>Не вмістилося в бюджет:</span> ' + missing.map(function (g) { return esc(g.name); }).join(", ") + "</div>" : "");
  $("tot").textContent = fmt(total);

  var m = $("msg"), up = Math.ceil(lastFull / 100) * 100;
  if (total <= b) {
    m.innerHTML = "Вкладаємось у бюджет. Залишок: " + fmt(b - total) +
      (missing.length ? ". Для повного комплекту треба " + fmt(lastFull) + (up > b ? ' <button class="link" data-bud="' + up + '">Встановити ' + fmt(up) + "</button>" : "") : ". Комплект повний");
    m.className = "msg ok";
  } else if (over) {
    m.innerHTML = "Перевищення всього на " + fmt(total - b) + " – без цього не вистачить на базові речі. " + '<button class="link" data-bud="' + Math.ceil(total / 100) * 100 + '">Підняти бюджет до ' + fmt(Math.ceil(total / 100) * 100) + "</button>";
    m.className = "msg warn";
  } else {
    m.innerHTML = "Найдешевша база для " + n + " " + plural(n, "людини", "людей", "людей") + " коштує " + fmt(minEss) + ". Збільш бюджет, зменш кількість людей або відміть, що з речей у тебе вже є.";
    m.className = "msg bad";
  }
  lastRows = rows;
  $("addSet").disabled = !rows.length;
}

/* "Вже маю": виключити речі, які в людини є */
function renderOwned(t) {
  var roles = Object.keys(PLAN[t]).filter(function (r) { return r !== "x"; });
  $("owned").innerHTML = roles.map(function (r) {
    return '<button class="chip' + (owned[r] ? " on" : "") + '" data-own="' + r + '">' + (owned[r] ? ic("check") : "") + ROLE_NAMES[r] + "</button>";
  }).join("");
}

/* ---------- Сторінка товару ---------- */
function viewProduct(id) {
  var p = byId(id);
  if (!p) return notFound();
  var isKit = String(p.id).charAt(0) === "k", q = cart[p.id] || 0, out = maxQty(p) <= 0;
  var catName = isKit ? "Готові набори" : C[p.cat];
  var feats = isKit ? p.items.map(function (i) { var x = byId(i); return x ? x.name : ""; }) : (p.feats || []);
  var specs = isKit
    ? [["Кількість речей", p.items.length + " шт."], ["Окремо коштували б", fmt(p.items.reduce(function (s, i) { var x = byId(i); return s + (x ? x.price : 0); }, 0))], ["Гарантія", "12 місяців"]]
    : [["Категорія", catName], ["Підходить для", (p.trips || "").split("").map(function (t) { return TRIPS[t]; }).filter(Boolean).join(", ") || "Будь-яких поїздок"], ["Код товару", "RK-" + String(p.id).padStart(4, "0")], ["Гарантія", "12 місяців"]];
  var related = isKit ? [] : products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
  var old = p.old && p.old > p.price ? p.old : 0;

  return '<div class="w page">' +
    '<div class="crumbs"><a href="#/">Головна</a>›<a href="#/" data-s="' + (isKit ? "kits" : "catalog") + '"' + (isKit ? "" : ' data-go="' + p.cat + '"') + ">" + esc(catName) + "</a>›<span>" + esc(p.name) + "</span></div>" +
    '<div class="pd"><div>' + (isKit ? '<div class="ph" style="background:#dfeee4"><img src="' + p.img + '" alt=""></div>' : ph(p)) + "</div><div>" +
      (isKit ? '<span class="tag">' + p.tag + "</span>" : '<span class="tag">' + esc(catName) + "</span>") +
      "<h1>" + esc(p.name) + "</h1>" + stars(p) +
      '<div class="price-l"><b>' + fmt(p.price) + "</b>" + (old ? "<s>" + fmt(old) + '</s><span class="badge">−' + Math.round((1 - p.price / old) * 100) + "%</span>" : "") + "</div>" +
      (isKit ? '<span class="stock">Збираємо за 1 день</span>' : out ? '<span class="stock no">Немає в наявності</span>' : '<span class="stock">В наявності: ' + p.stock + " шт.</span>") +
      '<div class="buy">' +
        (q ? qtyCtl(p.id, q, true) + '<a class="btn sec" href="#/cart">' + ic("cart") + ' Перейти в кошик</a>'
           : '<button class="btn" data-add="' + p.id + '"' + (out ? " disabled" : "") + ">" + ic("cart") + " Додати в кошик</button>") +
        '<button class="btn outline" data-buy="' + p.id + '"' + (out ? " disabled" : "") + ">" + ic("zap") + " Купити зараз</button>" +
      "</div>" +
      (q ? '<p class="note">У кошику: ' + q + " шт. на суму " + fmt(q * p.price) + "</p>" : "") +
      '<p class="desc">' + esc(p.desc) + "</p>" +
      (isKit ? "<h3 style=\"font-size:16px;margin-bottom:10px\">Що входить у набір</h3>" : "") +
      '<ul class="feats">' + feats.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" +
      '<table class="specs">' + specs.map(function (s) { return "<tr><td>" + s[0] + "</td><td>" + esc(s[1]) + "</td></tr>"; }).join("") + "</table>" +
      '<div class="perks"><div>' + ic("truck") + 'Безкоштовна доставка від ' + fmt(FREE_FROM) + '</div><div>' + ic("undo") + '14 днів на повернення</div><div>' + ic("shield") + 'Гарантія 12 місяців</div></div>' +
    "</div></div>" +
    (related.length ? '<section style="padding-bottom:0"><h2 style="font-size:24px;margin-bottom:20px">Схожі товари</h2><div class="grid prods">' + related.map(card).join("") + "</div></section>" : "") +
    "</div>";
}

/* ---------- Кошик ---------- */
function viewCart() {
  var t = totals();
  if (!t.items.length) return '<div class="w page"><div class="card empty"><div class="big">' + ic("cart") + '</div><h2>Кошик порожній</h2><p>Додай щось корисне для своєї пригоди.</p><a class="btn" href="#/" data-s="catalog">До каталогу</a></div></div>';
  var left = Math.max(0, FREE_FROM - (t.sub - t.disc));
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<span>Кошик</span></div>' +
    '<div class="page-h"><h1>Кошик</h1><button class="link" id="clearCart">Очистити кошик</button></div>' +
    '<div class="cart-l"><div class="card">' + t.items.map(function (x) {
      return '<div class="ci">' + ph(x.p, ' data-open="' + x.p.id + '"') +
        '<div><h3 data-open="' + x.p.id + '">' + esc(x.p.name) + '</h3><div class="one">' + fmt(x.p.price) + " / шт.</div>" +
        '<div class="ctl">' + qtyCtl(x.p.id, x.q) + '<button class="rm" data-rm="' + x.p.id + '">' + ic("trash") + ' Видалити</button></div></div>' +
        '<div class="sum-i">' + fmt(x.p.price * x.q) + "</div></div>";
    }).join("") + "</div>" +
    '<aside class="card summary"><h3 style="font-size:18px;margin-bottom:12px">Разом</h3>' +
      '<div class="line"><span>Товари (' + cartCount() + ")</span><b>" + fmt(t.sub) + "</b></div>" +
      (t.disc ? '<div class="line"><span>Знижка ' + promo + " (−" + t.pct + '%)</span><b style="color:var(--ok)">−' + fmt(t.disc) + "</b></div>" : "") +
      '<div class="line"><span>Доставка</span><b>' + (t.del ? fmt(t.del) : "Безкоштовно") + "</b></div>" +
      '<div class="free-bar"><i style="width:' + Math.min(100, (t.sub - t.disc) / FREE_FROM * 100) + '%"></i></div>' +
      '<div class="note">' + (left ? "Ще " + fmt(left) + " до безкоштовної доставки" : "Доставка безкоштовна") + "</div>" +
      '<div class="promo"><input id="promoIn" placeholder="Промокод" value="' + esc(promo) + '"><button class="btn sm sec" id="promoBtn">OK</button></div>' +
      '<div class="note" style="margin-top:-6px">Спробуй <b>ROUTE10</b> – мінус 10%</div>' +
      '<div class="total"><span>До сплати</span><b>' + fmt(t.total) + "</b></div>" +
      '<a class="btn block" style="margin-top:16px" href="#/checkout" id="toCheckout">Оформити замовлення ›</a>' +
      '<a class="btn outline block" style="margin-top:10px" href="#/" data-s="catalog">Продовжити покупки</a>' +
    "</aside></div></div>";
}

/* ---------- Оформлення та оплата ---------- */
var DELIV = { np: ["Нова пошта, відділення", "1–2 дні"], courier: ["Кур'єр за адресою", "1–2 дні", 149], pickup: ["Самовивіз з магазину, Київ", "сьогодні", 0] };
var co = { deliv: "np", pay: "card" };
function delCost() {
  if (co.deliv === "np") { var t = totals(0); return t.total >= FREE_FROM ? 0 : 99; }
  return DELIV[co.deliv][2];
}
function viewCheckout() {
  var t = totals(delCost());
  var opt = function (name, val, title, sub, cur) {
    return '<label class="opt"><input type="radio" name="' + name + '" value="' + val + '"' + (cur === val ? " checked" : "") + "><span>" + title + "</span><small>" + sub + "</small></label>";
  };
  var npCost = totals(0).total >= FREE_FROM ? "безкоштовно" : "99 ₴";
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<a href="#/cart">Кошик</a>›<span>Оформлення</span></div>' +
    '<div class="page-h"><h1>Оформлення замовлення</h1></div>' +
    '<div class="co"><form id="coForm" novalidate>' +
      '<div class="card"><h3><span class="n">1</span>Контактні дані</h3><div class="two">' +
        '<div class="field"><label>Ім\'я та прізвище</label><input name="name" required placeholder="Тарас Шевченко" value="' + esc(store.get("rk_co_name", "")) + '"></div>' +
        '<div class="field"><label>Телефон</label><input name="phone" required placeholder="+380 __ ___ __ __" value="' + esc(store.get("rk_co_phone", "")) + '"></div>' +
        '<div class="field"><label>Email для чека</label><input name="email" type="email" required placeholder="you@mail.com" value="' + esc(store.get("rk_co_email", "")) + '"></div>' +
        '<div class="field"><label>Місто</label><input name="city" required placeholder="Київ" value="' + esc(store.get("rk_co_city", "")) + '"></div>' +
      "</div></div>" +
      '<div class="card"><h3><span class="n">2</span>Доставка</h3><div class="opts">' +
        opt("deliv", "np", ic("box") + "Нова пошта, відділення", npCost, co.deliv) +
        opt("deliv", "courier", ic("truck") + "Кур'єр за адресою", "149 ₴", co.deliv) +
        opt("deliv", "pickup", ic("home") + "Самовивіз з магазину", "безкоштовно", co.deliv) +
      '</div><div class="field" style="margin-top:14px"' + (co.deliv === "pickup" ? ' hidden' : "") + '><label>' + (co.deliv === "np" ? "Номер відділення" : "Адреса доставки") + '</label><input name="addr" ' + (co.deliv === "pickup" ? "" : "required") + ' placeholder="' + (co.deliv === "np" ? "Відділення №12" : "вул. Хрещатик, 1, кв. 5") + '"></div></div>' +
      '<div class="card"><h3><span class="n">3</span>Оплата</h3><div class="opts">' +
        opt("pay", "card", ic("card") + "Карткою онлайн", "Visa / Mastercard", co.pay) +
        opt("pay", "gpay", ic("phone") + "Google Pay / Apple Pay", "в один дотик", co.pay) +
      '</div><p class="note" style="margin:12px 0 0">Це демонстраційна оплата: справжні гроші не списуються, дані картки не потрібні.</p></div>' +
      '<div class="field" style="margin-top:16px"><label>Коментар до замовлення</label><textarea name="comment" placeholder="Необов\'язково"></textarea></div>' +
    "</form>" +
    '<aside class="card summary"><h3 style="font-size:18px;margin-bottom:8px">Ваше замовлення</h3>' +
      t.items.map(function (x) { return '<div class="mini">' + ph(x.p) + "<div>" + esc(x.p.name) + "<br><small>" + x.q + " × " + fmt(x.p.price) + "</small></div><b>" + fmt(x.p.price * x.q) + "</b></div>"; }).join("") +
      '<div class="line" style="margin-top:8px"><span>Товари</span><b>' + fmt(t.sub) + "</b></div>" +
      (t.disc ? '<div class="line"><span>Знижка ' + promo + '</span><b style="color:var(--ok)">−' + fmt(t.disc) + "</b></div>" : "") +
      '<div class="line"><span>Доставка</span><b>' + (t.del ? fmt(t.del) : "Безкоштовно") + "</b></div>" +
      '<div class="total"><span>До сплати</span><b>' + fmt(t.total) + "</b></div>" +
      '<button class="btn block" style="margin-top:16px" id="payBtn">' + ic("lock") + ' Оплатити ' + fmt(t.total) + "</button>" +
      '<a class="btn outline block" style="margin-top:10px" href="#/cart">‹ Назад до кошика</a>' +
    "</aside></div></div>";
}
function openTx(info) {
  var t = totals(delCost()), no = "RK-" + Date.now().toString().slice(-6);
  var root = $("modalRoot");
  root.innerHTML = '<div class="modal" id="txModal"><div class="tx">' +
    '<div class="tx-h"><div><small>RouteKit Pay · транзакція</small><b>' + no + '</b></div><button class="tx-close" id="txClose" aria-label="Закрити">✕</button></div>' +
    '<div class="tx-b" id="txBody">' +
      '<p class="note" style="margin:0 0 8px">Отримувач: <b>ТОВ «RouteKit»</b> · ' + (co.pay === "card" ? "картка" : "Google/Apple Pay") + "</p>" +
      t.items.map(function (x) { return '<div class="mini">' + ph(x.p) + "<div>" + esc(x.p.name) + "<br><small>" + x.q + " × " + fmt(x.p.price) + "</small></div><b>" + fmt(x.p.price * x.q) + "</b></div>"; }).join("") +
      (t.disc ? '<div class="line" style="display:flex;justify-content:space-between;color:var(--mut);padding-top:8px"><span>Знижка</span><b style="color:var(--ok)">−' + fmt(t.disc) + "</b></div>" : "") +
      '<div style="display:flex;justify-content:space-between;color:var(--mut);padding-top:6px"><span>' + DELIV[co.deliv][0] + "</span><b>" + (t.del ? fmt(t.del) : "0 ₴") + "</b></div>" +
      '<div class="total"><span>Сума до оплати</span><b>' + fmt(t.total) + "</b></div>" +
      '<button class="btn block" id="txPay">Оплатити ' + fmt(t.total) + "</button>" +
      '<div class="secure">' + ic("lock") + ' Захищене з\'єднання · демо-режим, кошти не списуються</div>' +
    "</div></div></div>";
  var close = function () { root.innerHTML = ""; };
  $("txClose").onclick = close;
  $("txModal").onclick = function (e) { if (e.target.id === "txModal" && !$("txModal").dataset.busy) close(); };
  $("txPay").onclick = function () {
    $("txModal").dataset.busy = "1"; $("txClose").style.visibility = "hidden";
    $("txBody").innerHTML = '<div class="state"><div class="spin"></div><h3>Обробка платежу…</h3><p class="note">Зв\'язуємося з банком, не закривай вікно</p><div class="progress"><i></i></div></div>';
    setTimeout(function () {
      var order = {
        no: no, date: new Date().toISOString(), user: user ? user.login : "guest", info: info,
        delivery: DELIV[co.deliv][0], pay: co.pay, sub: t.sub, disc: t.disc, del: t.del, total: t.total, status: "Оплачено", promo: promo,
        items: t.items.map(function (x) { return { id: x.p.id, name: x.p.name, price: x.p.price, q: x.q }; })
      };
      orders.unshift(order); store.set("rk_orders", orders);
      t.items.forEach(function (x) { if (typeof x.p.id === "number") x.p.stock = Math.max(0, x.p.stock - x.q); });
      saveProducts();
      cart = {}; saveCart(); promo = ""; store.set("rk_promo", ""); updateHeader();
      $("txBody").innerHTML = '<div class="state"><div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
        "<h3>Оплачено!</h3><p class=\"note\">Замовлення <b>" + no + "</b> на суму <b>" + fmt(t.total) + "</b> успішно оплачено.<br>Чек надіслано на " + esc(info.email) + ".</p>" +
        '<p class="note">Доставка: ' + DELIV[co.deliv][0] + ", орієнтовно " + DELIV[co.deliv][1] + ".</p>" +
        '<div style="display:grid;gap:10px;margin-top:18px"><a class="btn sec" href="#/orders" id="txOrders">Мої замовлення</a><a class="btn outline" href="#/" id="txHome">На головну</a></div></div>';
      $("txClose").style.visibility = ""; delete $("txModal").dataset.busy;
      $("txOrders").onclick = $("txHome").onclick = close;
      $("txClose").onclick = function () { close(); location.hash = "#/orders"; };
    }, 2300);
  };
}

/* ---------- Авторизація ---------- */
var loginTab = "user";
function viewLogin(qs) {
  if (user) {
    var my = orders.filter(function (o) { return o.user === user.login; });
    return '<div class="w page"><div class="auth"><div class="card" style="text-align:center"><div style="font-size:56px">' + ic(user.role === "admin" ? "sliders" : "user", "avatar") + "</div>" +
      "<h2>" + esc(user.name) + '</h2><p class="muted">Логін: <b>' + esc(user.login) + "</b> · роль: <b>" + (user.role === "admin" ? "адміністратор" : "користувач") + "</b></p>" +
      '<div style="display:grid;gap:10px;margin-top:20px">' +
        (user.role === "admin" ? '<a class="btn sec" href="#/admin">' + ic("sliders") + ' Адмін-панель</a>' : "") +
        '<a class="btn outline" href="#/orders">' + ic("box") + ' Мої замовлення (' + my.length + ")</a>" +
        '<button class="btn danger" id="logoutBtn">Вийти</button></div></div></div></div>';
  }
  return '<div class="w page"><div class="auth"><div class="card">' +
    '<h1 style="font-size:26px">Вхід</h1><p class="muted" style="margin:6px 0 0">' + (qs.next ? "Увійди, щоб оформити замовлення" : "Увійди у свій акаунт RouteKit") + "</p>" +
    '<div class="tabs"><button data-tab="user" class="' + (loginTab === "user" ? "on" : "") + '">' + ic("user") + ' Користувач</button><button data-tab="admin" class="' + (loginTab === "admin" ? "on" : "") + '">' + ic("sliders") + ' Адміністратор</button></div>' +
    '<form id="loginForm" style="display:grid;gap:14px" data-next="' + esc(qs.next || "") + '">' +
      '<div class="field"><label>Логін</label><input name="login" autocomplete="username" placeholder="' + loginTab + '"></div>' +
      '<div class="field"><label>Пароль</label><input name="pass" type="password" autocomplete="current-password" placeholder="••••"></div>' +
      '<div class="err-t" id="loginErr"></div>' +
      '<button class="btn block" type="submit">Увійти</button>' +
    "</form>" +
    '<div class="hint">Демо-доступ: ' + (loginTab === "admin" ? "логін <code>admin</code>, пароль <code>admin</code> – доступна вкладка редагування товарів." : "логін <code>user</code>, пароль <code>user</code> – кошик, оплата, історія замовлень.") +
    ' <button class="link" id="fillDemo">Заповнити</button></div>' +
    "</div></div></div>";
}

/* ---------- Мої замовлення ---------- */
function orderCard(o, showUser) {
  var d = new Date(o.date);
  return '<a class="card order" href="#/order/' + o.no + '"><div class="order-h"><div><b>' + o.no + '</b> <span class="muted">· ' + d.toLocaleDateString("uk-UA") + " " + d.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }) +
    (showUser ? " · " + esc(o.user) : "") + '</span></div><span class="badge">' + ic("check") + ' ' + o.status + "</span></div>" +
    o.items.map(function (i) { return '<div class="line" style="display:flex;justify-content:space-between;padding:4px 0"><span>' + esc(i.name) + ' <span class="muted">× ' + i.q + "</span></span><b>" + fmt(i.price * i.q) + "</b></div>"; }).join("") +
    '<div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);margin-top:8px;padding-top:10px;font-weight:700"><span class="muted">' + esc(o.delivery) + "</span><span>" + fmt(o.total) + ' <span class="more">Деталі ›</span></span></div></a>';
}
var PAY_NAMES = { card: "Карткою онлайн", gpay: "Google Pay / Apple Pay" };
function viewOrder(no) {
  if (!user) { location.hash = "#/login?next=order/" + no; return ""; }
  var o = orders.filter(function (x) { return x.no === no; })[0];
  if (!o || (o.user !== user.login && user.role !== "admin")) return notFound();
  var d = new Date(o.date), i = o.info || {};
  var hrs = (Date.now() - d.getTime()) / 36e5, stage = hrs < 1 ? 0 : hrs < 24 ? 1 : hrs < 48 ? 2 : 3;
  var steps = ["Оплачено", "Комплектується", "Відправлено", "Доставлено"];
  var back = user.role === "admin" && o.user !== user.login ? ['#/admin', "Адмін-панель"] : ["#/orders", "Мої замовлення"];
  var info = [["Отримувач", i.name], ["Телефон", i.phone], ["Email", i.email], ["Місто", i.city], [o.delivery.indexOf("Нова") === 0 ? "Відділення" : "Адреса", i.addr], ["Коментар", i.comment]]
    .filter(function (r) { return r[1]; });
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<a href="' + back[0] + '">' + back[1] + "</a>›<span>" + o.no + "</span></div>" +
    '<div class="page-h"><div><h1>Замовлення ' + o.no + '</h1><p class="muted" style="margin:6px 0 0">від ' + d.toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" }) + ", " +
      d.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }) + (user.role === "admin" ? " · покупець: " + esc(o.user) : "") + "</p></div>" +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn outline" id="printOrder">' + ic("printer") + ' Роздрукувати чек</button><button class="btn" data-repeat="' + o.no + '">' + ic("repeat") + ' Повторити замовлення</button></div></div>' +
    '<div class="card" style="margin-bottom:16px"><div class="track">' + steps.map(function (s, k) {
      return '<div class="' + (k <= stage ? "done" : "") + (k === stage ? " cur" : "") + '"><i>' + (k <= stage ? ic("check") : k + 1) + "</i><span>" + s + "</span></div>";
    }).join("") + "</div></div>" +
    '<div class="co"><div><div class="card"><h3 style="font-size:18px;margin-bottom:8px">Товари</h3>' +
      o.items.map(function (it) {
        var p = byId(it.id);
        return '<div class="mini" style="padding:10px 0">' + (p ? ph(p, ' data-open="' + p.id + '"') : '<div class="ph" style="background:#eee"></div>') +
          "<div>" + (p ? '<a href="' + (String(p.id).charAt(0) === "k" ? "#/kit/" : "#/product/") + p.id + '">' + esc(it.name) + "</a>" : esc(it.name)) +
          "<br><small>" + it.q + " × " + fmt(it.price) + "</small></div><b>" + fmt(it.price * it.q) + "</b></div>";
      }).join("") + "</div>" +
      '<div class="card"><h3 style="font-size:18px;margin-bottom:8px">Доставка та контакти</h3><table class="specs">' +
        "<tr><td>Спосіб доставки</td><td>" + esc(o.delivery) + "</td></tr>" +
        info.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + esc(r[1]) + "</td></tr>"; }).join("") +
      "</table></div></div>" +
    '<aside class="card summary"><h3 style="font-size:18px;margin-bottom:8px">Оплата</h3>' +
      '<div class="line"><span>Статус</span><b><span class="badge">' + ic("check") + ' ' + o.status + "</span></b></div>" +
      '<div class="line"><span>Спосіб</span><b>' + (PAY_NAMES[o.pay] || "Онлайн") + "</b></div>" +
      '<div class="line"><span>Товари (' + o.items.reduce(function (s, x) { return s + x.q; }, 0) + ")</span><b>" + fmt(o.sub) + "</b></div>" +
      (o.disc ? '<div class="line"><span>Знижка' + (o.promo ? " " + esc(o.promo) : "") + '</span><b style="color:var(--ok)">−' + fmt(o.disc) + "</b></div>" : "") +
      '<div class="line"><span>Доставка</span><b>' + (o.del ? fmt(o.del) : "Безкоштовно") + "</b></div>" +
      '<div class="total"><span>Сплачено</span><b>' + fmt(o.total) + "</b></div>" +
      '<p class="note" style="margin:14px 0 0">Чек надіслано на ' + esc(i.email || "email") + ". Демо-оплата, кошти не списувались.</p>" +
    "</aside></div></div>";
}
function viewOrders() {
  if (!user) { location.hash = "#/login?next=orders"; return ""; }
  var my = orders.filter(function (o) { return o.user === user.login; });
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<span>Мої замовлення</span></div><div class="page-h"><h1>Мої замовлення</h1></div>' +
    (my.length ? my.map(function (o) { return orderCard(o); }).join("") : '<div class="card empty"><div class="big">' + ic("box") + '</div><p>Замовлень поки немає.</p><a class="btn" href="#/" data-s="catalog">До каталогу</a></div>') + "</div>";
}

/* ---------- Адмін-панель ---------- */
var admQ = "";
function viewAdmin() {
  var revenue = orders.reduce(function (s, o) { return s + o.total; }, 0);
  var list = products.filter(function (p) { return !admQ || p.name.toLowerCase().indexOf(admQ.toLowerCase()) > -1; });
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<span>Адмін-панель</span></div>' +
    '<div class="page-h"><div><h1>Адмін-панель</h1><p class="muted" style="margin:6px 0 0">Редагування товарів каталогу. Зміни одразу видно на сайті.</p></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn outline" id="admReset">' + ic("undo") + ' Скинути до стандартних</button><a class="btn" href="#/admin/edit/new">+ Додати товар</a></div></div>' +
    '<div class="adm-stats"><div><b>' + products.length + "</b><span>Товарів</span></div><div><b>" + products.filter(function (p) { return p.stock <= 0; }).length + "</b><span>Немає в наявності</span></div>" +
      "<div><b>" + orders.length + "</b><span>Замовлень</span></div><div><b>" + fmt(revenue) + "</b><span>Виручка</span></div></div>" +
    '<div class="search" style="margin-bottom:14px"><input type="search" id="admQ" placeholder="Пошук за назвою…" value="' + esc(admQ) + '" style="width:300px"></div>' +
    '<div class="tbl-w"><table class="tbl"><thead><tr><th></th><th>Назва</th><th>Категорія</th><th>Ціна, ₴</th><th>Склад</th><th>Статус</th><th></th></tr></thead><tbody>' +
    list.map(function (p) {
      return '<tr><td>' + ph(p) + "</td><td><b>" + esc(p.name) + '</b><br><span class="muted" style="font-size:12px">RK-' + String(p.id).padStart(4, "0") + "</span></td>" +
        "<td>" + esc(C[p.cat]) + "</td>" +
        '<td><input class="field" style="width:100px;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:700 14px Manrope" type="number" min="0" value="' + p.price + '" data-inl="price" data-id="' + p.id + '"></td>' +
        '<td><input style="width:70px;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:700 14px Manrope" type="number" min="0" value="' + p.stock + '" data-inl="stock" data-id="' + p.id + '"></td>' +
        "<td>" + (p.stock > 0 ? '<span class="badge">В наявності</span>' : '<span class="badge no">Немає</span>') + "</td>" +
        '<td style="white-space:nowrap"><a class="btn sm sec" href="#/admin/edit/' + p.id + '" title="Редагувати">' + ic("edit") + '</a> <a class="btn sm outline" href="#/product/' + p.id + '" title="Переглянути">' + ic("eye") + '</a> <button class="btn sm danger" data-del="' + p.id + '" title="Видалити">' + ic("trash") + '</button></td></tr>';
    }).join("") + "</tbody></table></div>" +
    '<h2 style="font-size:22px;margin:36px 0 16px">Усі замовлення</h2>' +
    (orders.length ? orders.map(function (o) { return orderCard(o, true); }).join("") : '<p class="muted">Замовлень ще немає.</p>') +
    "</div>";
}
function viewEdit(id) {
  var isNew = id === "new";
  var p = isNew ? { id: 0, cat: 0, role: "", trips: "", emoji: "📦", name: "", price: 0, old: 0, stock: 10, img: "", desc: "", feats: [] } : byId(id);
  if (!p) return notFound();
  var roles = { "": "Інше", bp: "Рюкзак", tent: "Намет", bag: "Спальник", th: "Термос", dish: "Посуд", head: "Налобний ліхтар", lamp: "Лампа", mat: "Килимок", pb: "Powerbank", st: "Пальник/плита", x: "Аксесуар" };
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<a href="#/admin">Адмін-панель</a>›<span>' + (isNew ? "Новий товар" : "Редагування") + "</span></div>" +
    '<div class="page-h"><h1>' + (isNew ? "Новий товар" : "Редагування товару") + "</h1></div>" +
    '<form class="card" id="editForm" data-id="' + id + '" style="display:grid;gap:16px">' +
      '<div class="edit-g"><div id="edPh">' + ph(p) + '</div><div style="display:grid;gap:14px">' +
        '<div class="field"><label>Назва</label><input name="name" required value="' + esc(p.name) + '"></div>' +
        '<div class="two"><div class="field"><label>Категорія</label><select name="cat">' + C.map(function (c, i) { return '<option value="' + i + '"' + (i === p.cat ? " selected" : "") + ">" + c + "</option>"; }).join("") + "</select></div>" +
        '<div class="field"><label>Тип (для автопідбору)</label><select name="role">' + Object.keys(roles).map(function (r) { return '<option value="' + r + '"' + (r === p.role ? " selected" : "") + ">" + roles[r] + "</option>"; }).join("") + "</select></div></div>" +
      "</div></div>" +
      '<div class="two"><div class="field"><label>Ціна, ₴</label><input name="price" type="number" min="0" required value="' + p.price + '"></div>' +
      '<div class="field"><label>Стара ціна, ₴ (для знижки, 0 – без)</label><input name="old" type="number" min="0" value="' + (p.old || 0) + '"></div></div>' +
      '<div class="two"><div class="field"><label>Кількість на складі</label><input name="stock" type="number" min="0" value="' + p.stock + '"></div>' +
      '</div>' +
      '<div class="field"><label>Фото (шлях або URL)</label><input name="img" id="edImg" placeholder="img/p1.jpg або https://…" value="' + esc(p.img) + '"></div>' +
      '<div class="field"><label>Підходить для</label><div class="chips">' + Object.keys(TRIPS).map(function (t) {
        return '<label class="opt" style="padding:8px 12px"><input type="checkbox" name="trip" value="' + t + '"' + ((p.trips || "").indexOf(t) > -1 ? " checked" : "") + "><span>" + TRIPS[t] + "</span></label>";
      }).join("") + "</div></div>" +
      '<div class="field"><label>Опис</label><textarea name="desc" rows="3">' + esc(p.desc) + "</textarea></div>" +
      '<div class="field"><label>Переваги (кожна з нового рядка)</label><textarea name="feats" rows="4">' + esc((p.feats || []).join("\n")) + "</textarea></div>" +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" type="submit">' + ic("save") + ' Зберегти</button><a class="btn outline" href="#/admin">Скасувати</a>' +
      (isNew ? "" : '<button class="btn danger" type="button" data-del="' + p.id + '" style="margin-left:auto">' + ic("trash") + ' Видалити товар</button>') + "</div>" +
    "</form></div>";
}

function viewCredits() {
  var list = Object.keys(REMOTE).map(function (id) {
    var p = byId(+id), r = REMOTE[id];
    return '<a href="' + r[1] + '" target="_blank" rel="noopener">' + (p ? ph(p) : "") + "<div>" + esc(p ? p.name : "Товар " + id) + "<small>" + r[2] + " · " + r[3] + "</small></div></a>";
  }).join("");
  return '<div class="w page"><div class="crumbs"><a href="#/">Головна</a>›<span>Фото товарів</span></div><div class="page-h"><div><h1>Фото товарів</h1>' +
    '<p class="muted" style="margin:8px 0 0;max-width:640px">Частина фото взята з Wikimedia Commons, Pixabay і Pexels за вільними ліцензіями. Автор і повний текст ліцензії вказані на сторінці кожного фото: натисни на картку.</p></div></div>' +
    '<div class="credits">' + list + "</div></div>";
}
function notFound() { return '<div class="w page"><div class="card empty"><div class="big">' + ic("compass") + '</div><h2>Сторінку не знайдено</h2><p>Схоже, ми заблукали.</p><a class="btn" href="#/">На головну</a></div></div>'; }
function guardAdmin() {
  if (!user || user.role !== "admin") { toast("Потрібен вхід як адміністратор"); loginTab = "admin"; location.hash = "#/login?next=admin"; return false; }
  return true;
}

/* ---------- Роутер ---------- */
function parse() {
  var h = location.hash.slice(1) || "/", sp = h.split("?"), qs = {};
  (sp[1] || "").split("&").forEach(function (kv) { if (kv) { var a = kv.split("="); qs[a[0]] = decodeURIComponent(a[1] || ""); } });
  return { path: sp[0], parts: sp[0].split("/").filter(Boolean), qs: qs };
}
function render() {
  var r = parse(), a = r.parts, html = null;
  if (!a.length) {
    $("home").classList.remove("hidden"); $("view").classList.add("hidden"); $("view").innerHTML = "";
    renderCatalog(); renderKits(); pick();
    if (pendingScroll) { var s = pendingScroll; pendingScroll = null; setTimeout(function () { var el = $(s); if (el) el.scrollIntoView(); }, 30); }
    else if (lastPath !== r.path) window.scrollTo(0, 0);
    document.title = "RouteKit – товари для подорожей та активного відпочинку";
  } else {
    if (a[0] === "product" || a[0] === "kit") html = viewProduct(a[1]);
    else if (a[0] === "cart") html = viewCart();
    else if (a[0] === "checkout") {
      if (!cartCount()) { location.hash = "#/cart"; return; }
      if (!user) { toast("Увійди, щоб оформити замовлення"); location.hash = "#/login?next=checkout"; return; }
      html = viewCheckout();
    }
    else if (a[0] === "login") html = viewLogin(r.qs);
    else if (a[0] === "orders") html = viewOrders();
    else if (a[0] === "order") html = viewOrder(a[1]);
    else if (a[0] === "credits") html = viewCredits();
    else if (a[0] === "admin") { if (!guardAdmin()) return; html = a[1] === "edit" ? viewEdit(a[2]) : viewAdmin(); }
    else html = notFound();
    if (html === "") return;
    $("home").classList.add("hidden"); $("view").classList.remove("hidden"); $("view").innerHTML = html;
    if (lastPath !== r.path) window.scrollTo(0, 0);
    var h1 = $("view").querySelector("h1"); document.title = (h1 ? h1.textContent + " – " : "") + "RouteKit";
  }
  lastPath = r.path;
  updateHeader();
  setSolid();
}
/* перемалювати поточну сторінку без прокрутки (після зміни кошика) */
function refresh() {
  var a = parse().parts;
  if (!a.length) { renderCatalog(); renderKits(); return; }
  if (a[0] === "checkout" && !cartCount()) { location.hash = "#/cart"; return; }
  render();
}

/* ---------- Події ---------- */
document.addEventListener("click", function (e) {
  var t = e.target, el;
  if ((el = t.closest("[data-s]"))) {
    e.preventDefault();
    if (el.dataset.go !== undefined) catFilter = +el.dataset.go;
    if (parse().parts.length) { pendingScroll = el.dataset.s; location.hash = "#/"; }
    else { if (el.dataset.go !== undefined) renderCatalog(); var sec = $(el.dataset.s); if (sec) sec.scrollIntoView(); }
    return;
  }
  if ((el = t.closest("[data-go]"))) { e.preventDefault(); catFilter = +el.dataset.go; renderCatalog(); $("catalog").scrollIntoView(); return; }
  if ((el = t.closest("[data-c]"))) { catFilter = +el.dataset.c; renderCatalog(); return; }
  if ((el = t.closest("[data-add]"))) { e.stopPropagation(); addToCart(el.dataset.add); return; }
  if ((el = t.closest("[data-buy]"))) { if (!cart[el.dataset.buy]) setQty(el.dataset.buy, 1, true); location.hash = "#/checkout"; return; }
  if ((el = t.closest("[data-inc]"))) { var id = el.dataset.inc; setQty(id, (cart[id] || 0) + 1); return; }
  if ((el = t.closest("[data-dec]"))) { var id2 = el.dataset.dec; setQty(id2, (cart[id2] || 0) - 1); return; }
  if ((el = t.closest("[data-rm]"))) { var p = byId(el.dataset.rm); setQty(el.dataset.rm, 0); if (p) toast("Видалено: " + p.name); return; }
  if ((el = t.closest("[data-del]"))) {
    var dp = byId(el.dataset.del);
    if (dp && confirm("Видалити товар «" + dp.name + "»?")) {
      products = products.filter(function (x) { return x.id !== dp.id; }); delete cart[dp.id];
      saveProducts(); saveCart(); toast("Товар видалено");
      if (parse().parts[1] === "edit") location.hash = "#/admin"; else render();
    }
    return;
  }
  if ((el = t.closest("[data-repeat]"))) {
    var ro = orders.filter(function (x) { return x.no === el.dataset.repeat; })[0], added = 0;
    if (ro) ro.items.forEach(function (it) { var rp = byId(it.id); if (rp && maxQty(rp) > 0) { setQty(it.id, (cart[it.id] || 0) + it.q, true); added++; } });
    toast(added ? "Додано в кошик: " + added + " " + plural(added, "позиція", "позиції", "позицій") : "Цих товарів уже немає в наявності", added ? "До кошика" : "", "#/cart");
    return;
  }
  if ((el = t.closest("[data-own]"))) { owned[el.dataset.own] = !owned[el.dataset.own]; pick(); return; }
  if ((el = t.closest("[data-bud]"))) { $("bud").value = el.dataset.bud; pick(); return; }
  if ((el = t.closest("[data-tab]"))) { loginTab = el.dataset.tab; render(); return; }
  if ((el = t.closest("[data-open]"))) { if (t.closest("button,a,input")) return; var oid = el.dataset.open; location.hash = (String(oid).charAt(0) === "k" ? "#/kit/" : "#/product/") + oid; return; }

  switch (t.id) {
    case "clearCart": if (confirm("Очистити кошик?")) { cart = {}; saveCart(); updateHeader(); render(); } break;
    case "promoBtn":
      var code = $("promoIn").value.trim().toUpperCase();
      if (!code) { promo = ""; store.set("rk_promo", ""); render(); break; }
      if (PROMOS[code]) { promo = code; store.set("rk_promo", code); toast("Промокод застосовано: −" + PROMOS[code] + "%"); render(); }
      else toast("Такого промокоду не існує");
      break;
    case "payBtn":
      var f = $("coForm"), ok = true;
      [].forEach.call(f.querySelectorAll("input[required]"), function (i) {
        var bad = !i.value.trim() || (i.type === "email" && !/^\S+@\S+\.\S+$/.test(i.value)) || (i.name === "phone" && i.value.replace(/\D/g, "").length < 10);
        i.classList.toggle("err", bad); if (bad) ok = false;
      });
      if (!ok) { toast("Заповни виділені поля"); var first = f.querySelector(".err"); if (first) first.focus(); break; }
      var info = { name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), city: f.city.value.trim(), addr: f.addr ? f.addr.value.trim() : "", comment: f.comment.value.trim() };
      store.set("rk_co_name", info.name); store.set("rk_co_phone", info.phone); store.set("rk_co_email", info.email); store.set("rk_co_city", info.city);
      openTx(info);
      break;
    case "printOrder": window.print(); break;
    case "logoutBtn": user = null; store.set("rk_user", null); toast("Ти вийшов з акаунту"); location.hash = "#/"; break;
    case "fillDemo": var lf = $("loginForm"); lf.login.value = loginTab; lf.pass.value = loginTab; break;
    case "admReset":
      if (confirm("Повернути всі товари до стандартного стану? Зміни адміністратора буде втрачено.")) { products = makeDefaults(); saveProducts(); toast("Каталог скинуто"); render(); }
      break;
    case "addSet":
      lastRows.forEach(function (r) { setQty(r.p.id, (cart[r.p.id] || 0) + r.q, true); });
      refresh(); toast("Комплект додано: " + lastRows.length + " " + plural(lastRows.length, "позиція", "позиції", "позицій"), "До кошика", "#/cart");
      break;
    case "themeBtn":
      var cur = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var nt = cur === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = nt; store.set("rk_theme", nt);
      break;
  }
});

document.addEventListener("change", function (e) {
  var t = e.target;
  if (t.name === "deliv" || t.name === "pay") {
    var f = $("coForm"), keep = {};
    if (f) [].forEach.call(f.querySelectorAll("input[name],textarea"), function (i) { if (i.type !== "radio") keep[i.name] = i.value; });
    co[t.name] = t.value; render();
    f = $("coForm"); if (f) for (var k in keep) if (f[k] && f[k].type !== "radio") f[k].value = keep[k];
  }
  if (t.dataset && t.dataset.inl) {
    var p = byId(t.dataset.id); if (!p) return;
    p[t.dataset.inl] = Math.max(0, +t.value || 0); saveProducts(); toast("Збережено: " + p.name); render();
  }
  if (t.id === "ppl") pick();
  if (t.id === "sort") { sortBy = t.value; renderCatalog(); }
});
document.addEventListener("input", function (e) {
  var t = e.target;
  if (t.id === "bud") pick();
  if (t.id === "q") { query = t.value; renderCatalog(); }
  if (t.id === "admQ") { admQ = t.value; var pos = t.selectionStart; render(); var n = $("admQ"); n.focus(); n.setSelectionRange(pos, pos); }
  if (t.id === "edImg") { $("edPh").innerHTML = ph({ id: 0, cat: +$("editForm").cat.value, role: $("editForm").role.value, img: t.value, name: "" }); }
  if (t.classList && t.classList.contains("err")) t.classList.remove("err");
});
document.addEventListener("submit", function (e) {
  var f = e.target; e.preventDefault();
  if (f.id === "loginForm") {
    var l = f.login.value.trim().toLowerCase(), acc = ACCOUNTS[l];
    if (!acc || acc.pass !== f.pass.value) { $("loginErr").textContent = "Невірний логін або пароль"; return; }
    user = { login: l, role: acc.role, name: acc.name }; store.set("rk_user", user);
    toast("Вітаємо, " + acc.name + "!");
    var next = f.dataset.next;
    location.hash = next ? "#/" + next : acc.role === "admin" ? "#/admin" : "#/";
  }
  if (f.id === "editForm") {
    var id = f.dataset.id, isNew = id === "new";
    if (!f.name.value.trim()) { f.name.classList.add("err"); toast("Вкажи назву"); return; }
    var p = isNew ? { id: products.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1 } : byId(id);
    p.name = f.name.value.trim(); p.cat = +f.cat.value; p.role = f.role.value;
    p.price = Math.max(0, +f.price.value || 0); p.old = Math.max(0, +f.old.value || 0); p.stock = Math.max(0, +f.stock.value || 0);
    p.emoji = p.emoji || "📦"; p.img = f.img.value.trim(); p.fit = p.fit || "";
    p.trips = [].map.call(f.querySelectorAll("input[name=trip]:checked"), function (c) { return c.value; }).join("");
    p.desc = f.desc.value.trim(); p.feats = f.feats.value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    if (isNew) products.push(p);
    saveProducts(); toast(isNew ? "Товар додано" : "Зміни збережено"); location.hash = "#/admin";
  }
});
$("trips").addEventListener("click", function (e) {
  var b = e.target.closest("[data-t]"); if (!b) return;
  trip = b.dataset.t; owned = {};
  [].forEach.call($("trips").children, function (c) { c.classList.toggle("on", c.dataset.t === trip); });
  pick();
});
window.addEventListener("hashchange", render);
window.addEventListener("storage", function (e) { if (e.key === "rk_cart") { cart = store.get("rk_cart", {}); refresh(); updateHeader(); } });

/* ---------- Ефекти: шапка, поява блоків, іскри ---------- */
function setSolid() { $("hdr").classList.toggle("solid", parse().parts.length > 0 || window.scrollY > 40); }
window.addEventListener("scroll", setSolid, { passive: true });

var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
}, { rootMargin: "0px 0px -8% 0px" }) : null;
[].forEach.call(document.querySelectorAll(".rv"), function (el, i) {
  if (io) { el.style.transitionDelay = (el.parentNode.classList.contains("grid") ? ([].indexOf.call(el.parentNode.children, el) * 80) : 0) + "ms"; io.observe(el); }
  else el.classList.add("in");
});

(function embers() {
  var cv = $("embers"); if (!cv || !cv.getContext) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), P = [];
  function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function spawn(init) {
    return { x: W * (0.35 + Math.random() * 0.65), y: init ? Math.random() * H : H + 10, r: 0.6 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4, ph: Math.random() * 6.28, life: 0, max: 260 + Math.random() * 380, h: 18 + Math.random() * 22 };
  }
  size(); window.addEventListener("resize", size);
  for (var i = 0; i < 70; i++) P.push(spawn(true));
  (function tick() {
    requestAnimationFrame(tick);
    if ($("home").classList.contains("hidden") || window.scrollY > H) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < P.length; i++) {
      var p = P[i]; p.life++; p.ph += 0.03;
      p.y -= p.vy; p.x += p.vx + Math.sin(p.ph) * 0.35;
      var a = Math.min(1, p.life / 40) * Math.max(0, 1 - p.life / p.max);
      if (a <= 0 || p.y < -10) { P[i] = spawn(false); continue; }
      var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, "hsla(" + p.h + ",100%,70%," + a + ")");
      g.addColorStop(0.4, "hsla(" + p.h + ",100%,55%," + a * 0.35 + ")");
      g.addColorStop(1, "hsla(" + p.h + ",100%,50%,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 6.283); ctx.fill();
    }
  })();
})();

/* ---------- Старт ---------- */
hydrateIcons();
var th = store.get("rk_theme", null); if (th) document.documentElement.dataset.theme = th;
render();
})();
