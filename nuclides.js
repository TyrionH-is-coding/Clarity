// 元素符号 → 示例核素的质量数 A，首项为默认示例。中子数 N = A − Z。
// 沪科技版《化学》必修第一册 4.2「原子结构」第 122–125 页的正文、例题与练习
// 涉及 H、C、O、Ne、Cl、Fe、U 的同位素。这里只选教学示例，未列出全部核素。
// https://r3-ndr.ykt.cbern.com.cn/edu_product/esp/assets_document/1982834a-3522-49d2-91b4-367ba2d9e5d0.pkg/pdf.pdf#page=128
// 默认示例优先选天然丰度高的核素。铅的同位素丰度随样品变化，采用 NIST 的代表值。
// https://ciaaw.org/isotopic-abundances.htm
// https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ascii=html&ele=&isotype=some
// 无标准原子量的元素沿用 elements.js 所据 IUPAC 2022 表中方括号内的质量数。
// https://iupac.org/wp-content/uploads/2022/05/IUPAC_Periodic_Table-04May22.pdf
window.NUCLIDES = {
  H: [1, 2, 3], He: [4],
  Li: [7], Be: [9], B: [11], C: [12, 13, 14], N: [14], O: [16, 17, 18], F: [19], Ne: [20, 22],
  Na: [23], Mg: [24], Al: [27], Si: [28], P: [31], S: [32], Cl: [35, 37], Ar: [40],
  K: [39], Ca: [40], Sc: [45], Ti: [48], V: [51], Cr: [52],
  Mn: [55], Fe: [56, 54, 57, 58], Co: [59], Ni: [58], Cu: [63], Zn: [64],
  Ga: [69], Ge: [74], As: [75], Se: [80], Br: [79], Kr: [84],
  Rb: [85], Sr: [88], Y: [89], Zr: [90], Nb: [93], Mo: [98],
  Tc: [97], Ru: [102], Rh: [103], Pd: [106], Ag: [107], Cd: [114],
  In: [115], Sn: [120], Sb: [121], Te: [130], I: [127], Xe: [132],
  Cs: [133], Ba: [138], La: [139], Ce: [140], Pr: [141], Nd: [142], Pm: [145], Sm: [152],
  Eu: [153], Gd: [158], Tb: [159], Dy: [164], Ho: [165], Er: [166], Tm: [169], Yb: [174],
  Lu: [175], Hf: [180], Ta: [181], W: [184], Re: [187], Os: [192], Ir: [193], Pt: [195],
  Au: [197], Hg: [202], Tl: [205], Pb: [208], Bi: [209], Po: [209], At: [210], Rn: [222],
  Fr: [223], Ra: [226], Ac: [227], Th: [232], Pa: [231], U: [238, 234, 235], Np: [237], Pu: [244],
  Am: [243], Cm: [247], Bk: [247], Cf: [251], Es: [252], Fm: [257], Md: [258], No: [259],
  Lr: [262], Rf: [267], Db: [268], Sg: [269], Bh: [270], Hs: [269], Mt: [277], Ds: [281],
  Rg: [282], Cn: [285], Nh: [286], Fl: [290], Mc: [290], Lv: [293], Ts: [294], Og: [294]
};
