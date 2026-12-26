// 一行只提示一个相关知识点。资料库与正文分开标注，保留比较范围。
// 沪科技版《化学》必修第二册第 3 页「资料库 · 金属之最」及同页正文。
// https://www.yeyulingfeng.com/wendang/91707457.html
// 常温下汞的物态另核 https://periodic-table.rsc.org/element/80/mercury
window.METAL_RECORDS = {
  Li: '锂是密度最小的金属。',
  Al: '在地壳所含的金属元素中，铝的含量最高。',
  Ca: '人体内含量最多的金属元素是钙。',
  Cr: '铬的硬度在金属中最大。',
  W:  '在所有金属中，钨的熔点最高。',
  Hg: '汞的熔点在金属中最低，常温常压下呈液态。'
};
// 「元素」与「单质」是不同的陈述对象。地壳和人体中的含量归入上面的资料库。
// 沪科技版《化学》必修第一册 §2.3 表 2.1、§3.1 硫、§3.2 固氮及铜与硝酸的反应，
// §4.1 图 4.6、4.7、4.9 和表 4.4。必修第二册 §5.1 的金属性质。
// https://www.yeyulingfeng.com/wendang/91707187.html
window.SUBSTANCES = {
  H:  { formula: 'H₂',  fact: '氢气是常用的还原剂。', source: '必修一 第 54 页' },
  Li: { formula: 'Li',  fact: '锂与水的反应比钠缓和。', source: '必修一 §4.1' },
  C:  { formula: 'C',   fact: '碳可用作还原剂。', source: '必修一 第 54 页' },
  N:  { formula: 'N₂',  fact: '放电或高温下，氮气和氧气化合生成一氧化氮。', source: '必修一 §3.2' },
  O:  { formula: 'O₂',  fact: '氧气是常用的氧化剂。', source: '必修一 第 54 页' },
  F:  { formula: 'F₂',  fact: '氟气在冷暗处就能与氢气剧烈反应。', source: '必修一 §4.1' },
  Na: { formula: 'Na',  fact: '钠与冷水剧烈反应，生成氢氧化钠和氢气。', source: '必修二 第 6 页' },
  Mg: { formula: 'Mg',  fact: '镁与冷水反应缓慢，与盐酸反应比铝剧烈。', source: '必修一 §4.1' },
  Al: { formula: 'Al',  fact: '铝在空气中形成的致密氧化膜能保护内部金属。', source: '必修二 第 6 页' },
  S:  { formula: 'S',   fact: '硫黄是黄色或淡黄色固体，不溶于水。', source: '必修一 §3.1' },
  Cl: { formula: 'Cl₂', fact: '氯气呈黄绿色，能将 Br⁻ 氧化成 Br₂。', source: '必修一 §2.3' },
  K:  { formula: 'K',   fact: '钾与水的反应比钠更剧烈。', source: '必修一 §4.1' },
  Fe: { formula: 'Fe',  fact: '高温下，铁与水蒸气反应生成四氧化三铁和氢气。', source: '必修二 第 6 页' },
  Cu: { formula: 'Cu',  fact: '铜与稀硝酸反应放出 NO，与浓硝酸反应放出 NO₂。', source: '必修一 §3.2' },
  Br: { formula: 'Br₂', fact: '常温常压下，溴是深棕红色液体，容易挥发。', source: '必修一 §2.3' },
  Ag: { formula: 'Ag',  fact: '银的导电性和导热性都居金属首位。', source: '必修二 第 3 页' },
  I:  { formula: 'I₂',  fact: '常温常压下，碘是紫黑色固体，能使淀粉溶液变蓝。', source: '必修一 §2.3' }
};
