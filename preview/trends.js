// Interactive teaching overlay for the standalone preview only.
(() => {
  'use strict';
  // 沪科技版必修一，印刷第 110 页表 4.1。按图 4.5 的范围分两段，稀有气体不参与。
  const radii={Li:152,Be:89,B:82,C:77,N:75,O:74,F:71,
               Na:186,Mg:160,Al:143,Si:117,P:110,S:102,Cl:99};
  // 必修二第 3 页资料库。简写只用于图例，详情沿用 METAL_RECORDS。
  const records={Li:'密度最小',Al:'地壳中含量最高的金属元素',Ca:'人体中含量最多的金属元素',Cr:'硬度最大',W:'熔点最高',Hg:'熔点最低'};
  const views={normal:'元素分类',radius:'原子半径',outer:'最外层电子数',records:'金属之最'};
  const data={
    radius:{
      value:e=>radii[e.symbol], min:71, max:186, unit:'pm', ticks:[50,100,150,200],
      source:'必修一 第 110–111 页 · 表 4.1、图 4.5',
      rule:'第 2、3 周期的主族元素，从左到右原子半径依次减小。',
      note:'氖和氩的原子半径测定依据不同，不参与比较。'
    },
    outer:{
      value:e=>e.z<=20?e.shells.at(-1):undefined, min:1,max:8,unit:'个',ticks:[0,2,4,6,8],
      source:'必修一 第 127 页 · 表 4.6',
      rule:'第 2、3 周期从左到右，原子的最外层电子数从 1 依次增至 8。',
      note:'横轴为原子序数（1～20）。氦原子只有一个电子层，排满时有 2 个电子。'
    }
  };
  const table=$('#table-view');
  const modeBar=document.createElement('div');
  modeBar.className='view-modes';
  modeBar.setAttribute('role','group');
  modeBar.setAttribute('aria-label','选择元素格内容');
  modeBar.innerHTML=Object.entries(views).map(([key,name])=>
    `<button type="button" data-view="${key}" aria-pressed="false">${name}</button>`).join('');
  $('.tools').prepend(modeBar);
  const legend=document.createElement('footer');
  legend.id='trend-key';
  table.append(legend);
  const panel=document.createElement('div');
  panel.className='preview trend-panel';
  panel.hidden=true;
  const place=()=>preview.after(panel);
  place();
  matchMedia('(max-width: 800px)').addEventListener('change',place);
  let mode,measured,partner,points;
  const cellNames=new Map(ELEMENTS.map(e=>[e,byZ.get(e.z).getAttribute('aria-label')]));
  const isMeasured=e=>measured?.value(e)!=null;
  const peer=e=>e.period===2?zEl(e.z+8):e.period===3?zEl(e.z-8):null;
  const keyButton=(e,content)=>`<button type="button" data-pick="${e.z}">${content}</button>`;

  function fillTable(){
    for(const e of ELEMENTS){
      const cell=byZ.get(e.z);
      const value=measured?.value(e);
      const record=mode==='records' && records[e.symbol];
      cell.classList.toggle('measured',value!=null);
      cell.classList.toggle('recorded',!!record);
      cell.classList.remove('peer');
      cell.classList.toggle('deep',value!=null && (value-measured.min)/(measured.max-measured.min)>.58);
      cell.querySelector('.reading-value')?.remove();
      cell.style.removeProperty('--level');
      let label=cellNames.get(e);
      if(value!=null){
        const level=(value-measured.min)/(measured.max-measured.min);
        cell.style.setProperty('--level',level);
        cell.insertAdjacentHTML('beforeend',`<span class="reading-value">${value}</span>`);
        label+=`，${views[mode]} ${value} ${measured.unit}`;
      } else if(record)label+='，'+METAL_RECORDS[e.symbol];
      cell.setAttribute('aria-label',label);
    }
  }

  function makeChart(){
    const items=ELEMENTS.filter(isMeasured);
    const {ticks,unit,value}=measured;
    const low=ticks[0], high=ticks.at(-1);
    const x=e=>35+344*(e.z-items[0].z)/(items.at(-1).z-items[0].z);
    const y=n=>107-91*(n-low)/(high-low);
    const line=group=>group.map(e=>x(e)+','+y(value(e))).join(' ');
    const periods=[...new Set(items.map(e=>e.period))];
    const paths=periods.map(p=>{
      const group=items.filter(e=>e.period===p);
      return `<polygon fill="url(#area)" points="${x(group[0])},107 ${line(group)} ${x(group.at(-1))},107"/>
        <polyline points="${line(group)}" stroke="#216ce1" stroke-width="2.4" stroke-linejoin="round" fill="none"/>`;
    }).join('');
    const guides=ticks.map(n=>`<path d="M28 ${y(n)}H389" stroke="#dae4f3" stroke-dasharray="3 3"/>
      <text x="20" y="${y(n)+4}" text-anchor="end">${n}</text>`).join('');
    const marks=items.map(e=>`<g data-mark="${e.z}">
      <line x1="${x(e)}" x2="${x(e)}" y1="${y(value(e))}" y2="108" stroke-dasharray="2 3"/>
      <circle cx="${x(e)}" cy="${y(value(e))}" r="3.6"/>
      <text x="${x(e)}" y="124" text-anchor="middle">${mode==='outer'?e.z:e.symbol}</text></g>`).join('');
    const targets=items.map(e=>`<button type="button" class="target" data-pick="${e.z}"
      style="left:${x(e)/4}%;width:${86/(items.at(-1).z-items[0].z)}%"
      aria-label="${e.name} ${e.symbol}，${views[mode]} ${value(e)} ${unit}"></button>`).join('');
    panel.innerHTML=`<div class="trend-box">
        <button type="button" class="stat"></button>
        <div class="plot" role="group" aria-label="${views[mode]}随原子序数的变化，按周期分段">
          <svg viewBox="0 0 400 132" aria-hidden="true">
            <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="#468cff" stop-opacity=".26"/><stop offset="1" stop-color="#468cff" stop-opacity=".03"/>
            </linearGradient></defs>
            ${guides}${paths}${marks}
          </svg>${targets}
        </div>
      </div>`;
    points=$$('[data-mark]');
    $('.stat').onclick=()=>showCard(active);
  }

  function updateChart(e){
    const {unit,value}=measured;
    const other=isMeasured(e)?peer(e):null;
    partner?.classList.remove('peer');
    partner=other&&byZ.get(other.z);
    partner?.classList.add('peer');
    for(const mark of points){
      mark.classList.toggle('current',+mark.dataset.mark===e.z);
      mark.classList.toggle('counterpart',+mark.dataset.mark===other?.z);
    }
    let caption;
    if(other){
      caption=`同族的${other.name}为 ${value(other)} ${unit}`;
    }else if(mode==='radius'){
      caption=e.category==='noble'?'稀有气体不参与比较':'仅比较第 2、3 周期主族元素';
    }else if(!isMeasured(e))caption='仅展示前 20 号元素';
    else if(e.z===2)caption='第一层已排满';
    else caption=`${periodName(e)} · ${groupName(e)}`;
    const stat=$('.stat');
    stat.innerHTML=`<span class="stat-name">${cn(e)} ${e.symbol} <i></i> ${views[mode]}</span>
      <span class="stat-value">${isMeasured(e)?value(e)+' <small>'+unit+'</small>':'<small>未列入本图</small>'}</span>
      <span class="stat-peer">${caption}</span>`;
    stat.setAttribute('aria-label',stat.textContent.trim()+'，查看知识卡');
  }

  function fillLegend(){
    $('#legend').hidden=mode!=='normal';
    legend.hidden=mode==='normal';
    if(mode==='normal'){legend.replaceChildren();return}
    if(mode==='records'){
      legend.innerHTML=`<div class="record-choices">${Object.entries(records).map(([symbol,text])=>
        keyButton(elBySymbol[symbol],`<b>${symbol}</b><span>${text.replace('最','<wbr>最')}</span>`)).join('')}</div>
        <div class="record-source">沪科技版 · 必修二 第 3 页 · 资料库「金属之最」<span>汞在常温常压下的物态为补充常识</span></div>`;
      return;
    }
    const {min,max,unit,source,rule,note}=measured;
    legend.innerHTML=`<div class="legend-info">
      <div class="scale"><b>${views[mode]} / ${unit}</b><span>${min}</span><i></i><span>${max}</span>
        <span class="gray-key">本次不比较</span></div>
      <span class="key-source">${icon('book')} ${source}</span>
      </div>
      <div class="takeaway"><strong>${rule}</strong><span>${note}</span></div>`;
  }

  window.showTrend=e=>{
    if(measured){updateChart(e);return true}
    if(mode==='records'){
      for(const b of legend.querySelectorAll('[data-pick]'))b.setAttribute('aria-pressed',+b.dataset.pick===e.z);
    }
    return false;
  };
  function switchView(key){
    if(key===mode)return;
    if(filter)filterTable(null);
    mode=key;
    measured=data[mode];
    table.dataset.mode=mode;
    modeBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===key));
    $('#guide-copy').textContent=$('#guide-copy').dataset.tip=measured?'点击折线图可定位元素':'点击元素查看知识卡';
    $('.guide-extra').textContent=measured?'点击元素查看知识卡':'点击周期或族可高亮整行、整列';
    $('#show-mass').closest('label').hidden=!!measured;
    periodic.classList.toggle('with-mass',!measured && $('#show-mass').checked);
    panel.hidden=!measured;
    preview.hidden=!!measured;
    if(measured)makeChart();
    else panel.replaceChildren();
    fillTable();
    fillLegend();
    if(measured&&!isMeasured(pinned))selectCell(elBySymbol.Cl);
    if(mode==='records'&&!records[pinned.symbol])selectCell(elBySymbol.Li);
    showPreview(pinned,true);
  }
  modeBar.addEventListener('click',ev=>{
    const button=ev.target.closest('[data-view]');
    if(button)switchView(button.dataset.view);
  });
  $('#settings').addEventListener('change',()=>{
    if(measured)periodic.classList.remove('with-mass');
  });
  for(const region of [panel,legend]){
    region.addEventListener('pointermove',ev=>{
      const b=ev.target.closest('[data-pick]');
      if(b&&ev.pointerType!=='touch')showPreview(zEl(+b.dataset.pick));
    });
    region.addEventListener('focusin',ev=>{
      const b=ev.target.closest('[data-pick]');
      if(b)showPreview(zEl(+b.dataset.pick));
    });
    region.addEventListener('click',ev=>{
      const b=ev.target.closest('[data-pick]');
      if(b)selectCell(zEl(+b.dataset.pick),periodic.classList.contains('zoomed'));
    });
  }
  legend.addEventListener('pointerleave',()=>showPreview(pinned));
  switchView('radius');
})();
