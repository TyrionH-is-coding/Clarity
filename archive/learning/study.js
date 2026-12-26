(() => {
  'use strict';
  const root = $('#structure-view');
  // Each entry pairs a neutral atom with an ion or a second atom.
  // [atomic number of the other particle, signed charge]
  const pairs = [null, [3,0], [10,0], [3,1], [12,0], [13,0], [14,0], [15,0],
    [8,-2], [9,-1], [11,1], [11,1], [12,2], [13,3], [6,0], [7,0],
    [16,-2], [17,-1], [17,-1], [19,1], [20,2]];
  let current = 9, cover = false;
  function particle(z, charge=0) {
    const element = zEl(z), electrons = z - charge;
    const superscript = charge ? (['','','²','³'][Math.abs(charge)] + (charge > 0 ? '⁺':'⁻')) : '';
    // For these main-group examples the corresponding neutral atom has
    // the same shell populations. The charge on the nucleus stays +Z.
    return { z, electrons, layers:zEl(electrons).shells, symbol:element.symbol+superscript,
      label:element.name + (charge ? '离子' : '原子') };
  }
  function panel(p, hidden) {
    const content = hidden
      ? '<div class="st-blank">'+icon('pen')+'试着在纸上画出结构示意图</div>'
      : atomSVG(p.z,p.layers);
    return '<figure><figcaption><strong>'+p.symbol+'</strong>'+p.label+'</figcaption>'+
      '<div class="st-paper">'+content+'</div><p>'+(hidden ? '画好后点击「核对答案」' :
      '质子数 <b>'+p.z+'</b><i></i>核外电子数 <b>'+p.electrons+'</b>')+'</p></figure>';
  }
  function comparison(a,b,charge) {
    if (a.z === b.z) return a.label+(charge>0?'失去':'得到')+' '+Math.abs(charge)+' 个电子形成 '+b.symbol+'，核电荷数不变，两个圆圈内都写 +'+a.z+'。';
    if (a.electrons === b.electrons) return a.symbol+' 和 '+b.symbol+' 的核外电子排布相同。区分它们要看圆圈内的标记，分别是 +'+a.z+' 和 +'+b.z+'。';
    if (a.z === 2) return '氦和氖都属于稀有气体。氦原子的第一层只有 2 个电子就已排满，氖原子的第二层排有 8 个电子。';
    return a.label+'和'+b.label+'的最外层都有 '+a.layers.at(-1)+' 个电子，电子层数分别为 '+a.layers.length+' 和 '+b.layers.length+'。';
  }
  function draw() {
    const [other,charge] = pairs[current];
    const a = particle(current), b = particle(other,charge);
    root.querySelectorAll('[data-atom]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.atom===current));
    root.querySelector('.st-pair').innerHTML = panel(a,false)+panel(b,cover);
    root.querySelector('.st-note').innerHTML = icon('bulb')+'<span>'+(cover ?
      '先确定核电荷数，再确定核外电子总数，最后在每条弧线上写出该层电子数。' : comparison(a,b,charge))+'</span>';
    const toggle = root.querySelector('#st-cover');
    toggle.innerHTML = icon(cover?'check':'eye')+(cover?'核对答案':'遮住右图');
    toggle.setAttribute('aria-pressed',cover);
  }
  window.renderStructure = () => {
    if (!root.firstElementChild) {
      root.innerHTML = '<div class="st-heading"><h1>结构示意图</h1><button class="chip" id="st-cover"></button></div>'+
        '<div class="st-card"><div class="st-picker" role="group" aria-label="按原子序数选择元素">'+
        ELEMENTS.slice(0,20).map(e=>'<button data-atom="'+e.z+'" aria-label="'+e.z+' '+e.name+' '+e.symbol+'"><small>'+e.z+'</small>'+e.symbol+'</button>').join('')+
        '</div><div class="st-pair" aria-live="polite"></div><p class="st-note"></p></div>'+
        '<div class="st-bottom"><span>'+icon('book')+' 沪科技版 · 必修第一册 §4.3</span><button id="st-next" class="text-link">下一组 '+icon('arrow')+'</button></div>';
      root.addEventListener('click',ev=>{
        const b = ev.target.closest('button');
        if(!b)return;
        if(b.id==='st-cover')cover=!cover;
        else if(b.id==='st-next')current=current%20+1;
        else if(b.dataset.atom)current=+b.dataset.atom;
        draw();
      });
    }
    draw();
  };
  window.openStructure = z => {
    current = z; cover = false;
    setMode('structure');
  };
})();
