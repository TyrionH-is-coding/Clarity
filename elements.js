// Clarity · 元素底表。数值按序号核对，按教学需要筛选展示。
// 中文名称依据中国化学会 https://www.chemsoc.org.cn/a2613.html
// 相对原子质量取 CIAAW 2024 简表中心值，题目给出数值时以题设为准。
// https://ciaaw.org/abridged-atomic-weights.htm
// 无标准原子量者依 IUPAC 2022 表用 [质量数] 表示代表核素，不能作平均相对原子质量。
// https://iupac.org/wp-content/uploads/2022/05/IUPAC_Periodic_Table-04May22.pdf
// 分层电子数核对沪科技版《化学》必修一第 127 页表 4.6（1–20），其余按 NIST
// 基态中性原子数据分层汇总至 U，未收录部分保留 null。Pd 基态最外已占层为第 4 层。
// https://www.nist.gov/pml/atomic-reference-data-electronic-structure-calculations/atomic-reference-data-electronic-8
// group 为 1–18 族序号。镧系、锕系独立成行。category 仅作版面分区，
// transition 对应主表 d 区，超重元素按位置归类，不从类别推断其已测性质。
(() => {
  "use strict";

  // Z、符号、中文名、英文名、周期、族、质量标注、分区、各层电子数
  const rows = [
    // 第 1 周期
    [  1, "H", "氢", "Hydrogen", 1, 1, "1.0080", "nonmetal", [1]],
    [  2, "He", "氦", "Helium", 1, 18, "4.0026", "noble", [2]],
    // 第 2 周期
    [  3, "Li", "锂", "Lithium", 2, 1, "6.94", "alkali", [2, 1]],
    [  4, "Be", "铍", "Beryllium", 2, 2, "9.0122", "alkaline", [2, 2]],
    [  5, "B", "硼", "Boron", 2, 13, "10.81", "metalloid", [2, 3]],
    [  6, "C", "碳", "Carbon", 2, 14, "12.011", "nonmetal", [2, 4]],
    [  7, "N", "氮", "Nitrogen", 2, 15, "14.007", "nonmetal", [2, 5]],
    [  8, "O", "氧", "Oxygen", 2, 16, "15.999", "nonmetal", [2, 6]],
    [  9, "F", "氟", "Fluorine", 2, 17, "18.998", "halogen", [2, 7]],
    [ 10, "Ne", "氖", "Neon", 2, 18, "20.180", "noble", [2, 8]],
    // 第 3 周期
    [ 11, "Na", "钠", "Sodium", 3, 1, "22.990", "alkali", [2, 8, 1]],
    [ 12, "Mg", "镁", "Magnesium", 3, 2, "24.305", "alkaline", [2, 8, 2]],
    [ 13, "Al", "铝", "Aluminium", 3, 13, "26.982", "post", [2, 8, 3]],
    [ 14, "Si", "硅", "Silicon", 3, 14, "28.085", "metalloid", [2, 8, 4]],
    [ 15, "P", "磷", "Phosphorus", 3, 15, "30.974", "nonmetal", [2, 8, 5]],
    [ 16, "S", "硫", "Sulfur", 3, 16, "32.06", "nonmetal", [2, 8, 6]],
    [ 17, "Cl", "氯", "Chlorine", 3, 17, "35.45", "halogen", [2, 8, 7]],
    [ 18, "Ar", "氩", "Argon", 3, 18, "39.95", "noble", [2, 8, 8]],
    // 第 4 周期
    [ 19, "K", "钾", "Potassium", 4, 1, "39.098", "alkali", [2, 8, 8, 1]],
    [ 20, "Ca", "钙", "Calcium", 4, 2, "40.078", "alkaline", [2, 8, 8, 2]],
    [ 21, "Sc", "钪", "Scandium", 4, 3, "44.956", "transition", [2, 8, 9, 2]],
    [ 22, "Ti", "钛", "Titanium", 4, 4, "47.867", "transition", [2, 8, 10, 2]],
    [ 23, "V", "钒", "Vanadium", 4, 5, "50.942", "transition", [2, 8, 11, 2]],
    [ 24, "Cr", "铬", "Chromium", 4, 6, "51.996", "transition", [2, 8, 13, 1]],
    [ 25, "Mn", "锰", "Manganese", 4, 7, "54.938", "transition", [2, 8, 13, 2]],
    [ 26, "Fe", "铁", "Iron", 4, 8, "55.845", "transition", [2, 8, 14, 2]],
    [ 27, "Co", "钴", "Cobalt", 4, 9, "58.933", "transition", [2, 8, 15, 2]],
    [ 28, "Ni", "镍", "Nickel", 4, 10, "58.693", "transition", [2, 8, 16, 2]],
    [ 29, "Cu", "铜", "Copper", 4, 11, "63.546", "transition", [2, 8, 18, 1]],
    [ 30, "Zn", "锌", "Zinc", 4, 12, "65.38", "transition", [2, 8, 18, 2]],
    [ 31, "Ga", "镓", "Gallium", 4, 13, "69.723", "post", [2, 8, 18, 3]],
    [ 32, "Ge", "锗", "Germanium", 4, 14, "72.630", "metalloid", [2, 8, 18, 4]],
    [ 33, "As", "砷", "Arsenic", 4, 15, "74.922", "metalloid", [2, 8, 18, 5]],
    [ 34, "Se", "硒", "Selenium", 4, 16, "78.971", "nonmetal", [2, 8, 18, 6]],
    [ 35, "Br", "溴", "Bromine", 4, 17, "79.904", "halogen", [2, 8, 18, 7]],
    [ 36, "Kr", "氪", "Krypton", 4, 18, "83.798", "noble", [2, 8, 18, 8]],
    // 第 5 周期
    [ 37, "Rb", "铷", "Rubidium", 5, 1, "85.468", "alkali", [2, 8, 18, 8, 1]],
    [ 38, "Sr", "锶", "Strontium", 5, 2, "87.62", "alkaline", [2, 8, 18, 8, 2]],
    [ 39, "Y", "钇", "Yttrium", 5, 3, "88.906", "transition", [2, 8, 18, 9, 2]],
    [ 40, "Zr", "锆", "Zirconium", 5, 4, "91.222", "transition", [2, 8, 18, 10, 2]],
    [ 41, "Nb", "铌", "Niobium", 5, 5, "92.906", "transition", [2, 8, 18, 12, 1]],
    [ 42, "Mo", "钼", "Molybdenum", 5, 6, "95.95", "transition", [2, 8, 18, 13, 1]],
    [ 43, "Tc", "锝", "Technetium", 5, 7, "[97]", "transition", [2, 8, 18, 13, 2]],
    [ 44, "Ru", "钌", "Ruthenium", 5, 8, "101.07", "transition", [2, 8, 18, 15, 1]],
    [ 45, "Rh", "铑", "Rhodium", 5, 9, "102.91", "transition", [2, 8, 18, 16, 1]],
    [ 46, "Pd", "钯", "Palladium", 5, 10, "106.42", "transition", [2, 8, 18, 18]],
    [ 47, "Ag", "银", "Silver", 5, 11, "107.87", "transition", [2, 8, 18, 18, 1]],
    [ 48, "Cd", "镉", "Cadmium", 5, 12, "112.41", "transition", [2, 8, 18, 18, 2]],
    [ 49, "In", "铟", "Indium", 5, 13, "114.82", "post", [2, 8, 18, 18, 3]],
    [ 50, "Sn", "锡", "Tin", 5, 14, "118.71", "post", [2, 8, 18, 18, 4]],
    [ 51, "Sb", "锑", "Antimony", 5, 15, "121.76", "metalloid", [2, 8, 18, 18, 5]],
    [ 52, "Te", "碲", "Tellurium", 5, 16, "127.60", "metalloid", [2, 8, 18, 18, 6]],
    [ 53, "I", "碘", "Iodine", 5, 17, "126.90", "halogen", [2, 8, 18, 18, 7]],
    [ 54, "Xe", "氙", "Xenon", 5, 18, "131.29", "noble", [2, 8, 18, 18, 8]],
    // 第 6 周期
    [ 55, "Cs", "铯", "Caesium", 6, 1, "132.91", "alkali", [2, 8, 18, 18, 8, 1]],
    [ 56, "Ba", "钡", "Barium", 6, 2, "137.33", "alkaline", [2, 8, 18, 18, 8, 2]],
    [ 57, "La", "镧", "Lanthanum", 6, null, "138.91", "lanthanide", [2, 8, 18, 18, 9, 2]],
    [ 58, "Ce", "铈", "Cerium", 6, null, "140.12", "lanthanide", [2, 8, 18, 19, 9, 2]],
    [ 59, "Pr", "镨", "Praseodymium", 6, null, "140.91", "lanthanide", [2, 8, 18, 21, 8, 2]],
    [ 60, "Nd", "钕", "Neodymium", 6, null, "144.24", "lanthanide", [2, 8, 18, 22, 8, 2]],
    [ 61, "Pm", "钷", "Promethium", 6, null, "[145]", "lanthanide", [2, 8, 18, 23, 8, 2]],
    [ 62, "Sm", "钐", "Samarium", 6, null, "150.36", "lanthanide", [2, 8, 18, 24, 8, 2]],
    [ 63, "Eu", "铕", "Europium", 6, null, "151.96", "lanthanide", [2, 8, 18, 25, 8, 2]],
    [ 64, "Gd", "钆", "Gadolinium", 6, null, "157.25", "lanthanide", [2, 8, 18, 25, 9, 2]],
    [ 65, "Tb", "铽", "Terbium", 6, null, "158.93", "lanthanide", [2, 8, 18, 27, 8, 2]],
    [ 66, "Dy", "镝", "Dysprosium", 6, null, "162.50", "lanthanide", [2, 8, 18, 28, 8, 2]],
    [ 67, "Ho", "钬", "Holmium", 6, null, "164.93", "lanthanide", [2, 8, 18, 29, 8, 2]],
    [ 68, "Er", "铒", "Erbium", 6, null, "167.26", "lanthanide", [2, 8, 18, 30, 8, 2]],
    [ 69, "Tm", "铥", "Thulium", 6, null, "168.93", "lanthanide", [2, 8, 18, 31, 8, 2]],
    [ 70, "Yb", "镱", "Ytterbium", 6, null, "173.05", "lanthanide", [2, 8, 18, 32, 8, 2]],
    [ 71, "Lu", "镥", "Lutetium", 6, null, "174.97", "lanthanide", [2, 8, 18, 32, 9, 2]],
    [ 72, "Hf", "铪", "Hafnium", 6, 4, "178.49", "transition", [2, 8, 18, 32, 10, 2]],
    [ 73, "Ta", "钽", "Tantalum", 6, 5, "180.95", "transition", [2, 8, 18, 32, 11, 2]],
    [ 74, "W", "钨", "Tungsten", 6, 6, "183.84", "transition", [2, 8, 18, 32, 12, 2]],
    [ 75, "Re", "铼", "Rhenium", 6, 7, "186.21", "transition", [2, 8, 18, 32, 13, 2]],
    [ 76, "Os", "锇", "Osmium", 6, 8, "190.23", "transition", [2, 8, 18, 32, 14, 2]],
    [ 77, "Ir", "铱", "Iridium", 6, 9, "192.22", "transition", [2, 8, 18, 32, 15, 2]],
    [ 78, "Pt", "铂", "Platinum", 6, 10, "195.08", "transition", [2, 8, 18, 32, 17, 1]],
    [ 79, "Au", "金", "Gold", 6, 11, "196.97", "transition", [2, 8, 18, 32, 18, 1]],
    [ 80, "Hg", "汞", "Mercury", 6, 12, "200.59", "transition", [2, 8, 18, 32, 18, 2]],
    [ 81, "Tl", "铊", "Thallium", 6, 13, "204.38", "post", [2, 8, 18, 32, 18, 3]],
    [ 82, "Pb", "铅", "Lead", 6, 14, "207.2", "post", [2, 8, 18, 32, 18, 4]],
    [ 83, "Bi", "铋", "Bismuth", 6, 15, "208.98", "post", [2, 8, 18, 32, 18, 5]],
    [ 84, "Po", "钋", "Polonium", 6, 16, "[209]", "post", [2, 8, 18, 32, 18, 6]],
    [ 85, "At", "砹", "Astatine", 6, 17, "[210]", "halogen", [2, 8, 18, 32, 18, 7]],
    [ 86, "Rn", "氡", "Radon", 6, 18, "[222]", "noble", [2, 8, 18, 32, 18, 8]],
    // 第 7 周期
    [ 87, "Fr", "钫", "Francium", 7, 1, "[223]", "alkali", [2, 8, 18, 32, 18, 8, 1]],
    [ 88, "Ra", "镭", "Radium", 7, 2, "[226]", "alkaline", [2, 8, 18, 32, 18, 8, 2]],
    [ 89, "Ac", "锕", "Actinium", 7, null, "[227]", "actinide", [2, 8, 18, 32, 18, 9, 2]],
    [ 90, "Th", "钍", "Thorium", 7, null, "232.04", "actinide", [2, 8, 18, 32, 18, 10, 2]],
    [ 91, "Pa", "镤", "Protactinium", 7, null, "231.04", "actinide", [2, 8, 18, 32, 20, 9, 2]],
    [ 92, "U", "铀", "Uranium", 7, null, "238.03", "actinide", [2, 8, 18, 32, 21, 9, 2]],
    [ 93, "Np", "镎", "Neptunium", 7, null, "[237]", "actinide", null],
    [ 94, "Pu", "钚", "Plutonium", 7, null, "[244]", "actinide", null],
    [ 95, "Am", "镅", "Americium", 7, null, "[243]", "actinide", null],
    [ 96, "Cm", "锔", "Curium", 7, null, "[247]", "actinide", null],
    [ 97, "Bk", "锫", "Berkelium", 7, null, "[247]", "actinide", null],
    [ 98, "Cf", "锎", "Californium", 7, null, "[251]", "actinide", null],
    [ 99, "Es", "锿", "Einsteinium", 7, null, "[252]", "actinide", null],
    [100, "Fm", "镄", "Fermium", 7, null, "[257]", "actinide", null],
    [101, "Md", "钔", "Mendelevium", 7, null, "[258]", "actinide", null],
    [102, "No", "锘", "Nobelium", 7, null, "[259]", "actinide", null],
    [103, "Lr", "铹", "Lawrencium", 7, null, "[262]", "actinide", null],
    [104, "Rf", "𬬻", "Rutherfordium", 7, 4, "[267]", "transition", null],
    [105, "Db", "𬭊", "Dubnium", 7, 5, "[268]", "transition", null],
    [106, "Sg", "𬭳", "Seaborgium", 7, 6, "[269]", "transition", null],
    [107, "Bh", "𬭛", "Bohrium", 7, 7, "[270]", "transition", null],
    [108, "Hs", "𬭶", "Hassium", 7, 8, "[269]", "transition", null],
    [109, "Mt", "鿏", "Meitnerium", 7, 9, "[277]", "transition", null],
    [110, "Ds", "𫟼", "Darmstadtium", 7, 10, "[281]", "transition", null],
    [111, "Rg", "𬬭", "Roentgenium", 7, 11, "[282]", "transition", null],
    [112, "Cn", "鿔", "Copernicium", 7, 12, "[285]", "transition", null],
    [113, "Nh", "鿭", "Nihonium", 7, 13, "[286]", "post", null],
    [114, "Fl", "𫓧", "Flerovium", 7, 14, "[290]", "post", null],
    [115, "Mc", "镆", "Moscovium", 7, 15, "[290]", "post", null],
    [116, "Lv", "𫟷", "Livermorium", 7, 16, "[293]", "post", null],
    [117, "Ts", "鿬", "Tennessine", 7, 17, "[294]", "halogen", null],
    [118, "Og", "鿫", "Oganesson", 7, 18, "[294]", "noble", null],
  ];

  window.ELEMENTS = rows.map(([z, symbol, name, en, period, group, mass, category, shells]) => ({
    z, symbol, name, en, period, group, mass, category, shells
  }));

  // 仅在字库缺失时作为替代文本。检索与标准答案始终使用 name。
  window.RARE_NAMES = {
    104: "lú", 105: "dù", 106: "xǐ", 107: "bō", 108: "hēi",
    109: "mài", 110: "dá", 111: "lún", 112: "gē", 113: "nǐ",
    114: "fū", 115: "mò", 116: "lì", 117: "tián", 118: "ào"
  };
})();
