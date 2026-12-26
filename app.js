'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const elBySymbol = Object.fromEntries(ELEMENTS.map(e=>[e.symbol,e]));
const glyphs = {
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  play:'<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h5"/><path d="M10.5 9v6l5-3z" fill="currentColor" stroke-width=".9"/>',
  expand:'<path d="M4 9V4h5M15 4h5v5M4 15v5h5M20 15v5h-5"/>',
  collapse:'<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  sliders:'<path d="M3 7h10m4 0h4M3 17h4m4 0h10"/><circle cx="15" cy="7" r="2.4"/><circle cx="9" cy="17" r="2.4"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  book:'<path d="M12 6c-2-1-5-2-10-1v14c4-1 7 0 10 1 3-1 6-2 10-1V5c-5-1-8 0-10 1v14"/>',
  pointer:'<path d="M3 3l6.2 17 2.4-6.2 6.1 6.2 2.3-2.3-6.1-6.1L20 9z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.3"/>',
};
const icon=key=>'<svg class="ico" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+glyphs[key]+'</svg>';
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const categories = {alkali:'碱金属',alkaline:'碱土金属',transition:'过渡金属',post:'其他金属',metalloid:'类金属',nonmetal:'其他非金属',halogen:'卤素',noble:'稀有气体',lanthanide:'镧系',actinide:'锕系'};
const hanNum='〇一二三四五六七';
const legacy=['','ⅠA','ⅡA','ⅢB','ⅣB','ⅤB','ⅥB','ⅦB','Ⅷ','Ⅷ','Ⅷ','ⅠB','ⅡB','ⅢA','ⅣA','ⅤA','ⅥA','ⅦA','0'];
let active=ELEMENTS[16],pinned=active,filter=null,oldGroups=false;
const series = {lanthanide:[57,71,7],actinide:[89,103,8]};
const expanded = new Set();
const sheet=$('#sheet'),preview=$('#preview'),periodic=$('#periodic'),query=$('#query');
const zEl=z=>ELEMENTS[z-1];
const byZ = new Map();
const groupName=e=> !e.group?categories[e.category]:(oldGroups?legacy[e.group]+' 族':'第 '+e.group+' 族');
const periodName=e=>'第'+hanNum[e.period]+'周期';
const massLabel=e=>String(e.mass).startsWith('[')?'代表核素质量数':'相对原子质量';
const readStorage=(key,def)=>{try{return JSON.parse(localStorage.getItem('clarity:'+key))??def}catch{return def}};
const persist=(key,val)=>{try{localStorage.setItem('clarity:'+key,JSON.stringify(val))}catch{}};
const rareMiss=new Set();
function testGlyphs(){
  // Compare rendered glyphs with LastResort. Keep the canonical name in each accessible label.
  const c=document.createElement('canvas');c.width=c.height=48;
  const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  ctx.font='34px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Songti SC",sans-serif';
  function glyph(t){
    ctx.clearRect(0,0,48,48);ctx.fillText(t,2,37);
    return c.toDataURL();
  }
  const missing=[glyph('\u{2FFFF}'),glyph('\u{10FFFF}'),glyph('\u0378')];
  for(const e of ELEMENTS.slice(103))if(missing.includes(glyph(e.name)))rareMiss.add(e.z);
}
testGlyphs();
function cn(e){
  return rareMiss.has(e.z)&&window.RARE_NAMES?.[e.z]?'<span class="roman">'+RARE_NAMES[e.z]+'</span>':e.name;
}
function atomSVG(z,layers){
  const width=82+layers.length*38;
  const arc=layers.map((num,i)=>{
    const r=52+38*i,h=39+7*i;
    const pt=dy=>(34+Math.sqrt(r*r-dy*dy)).toFixed(2)+' '+(68+dy);
    const curve=' A '+r+' '+r+' 0 0 1 ';
    return '<path d="M '+pt(-h)+curve+pt(-14)+' M '+pt(14)+curve+pt(h)+'"/><text x="'+(34+r)+'" y="76">'+num+'</text>';
  }).join('');
  return '<svg class="diagram" role="img" aria-label="结构示意图，核内加'+z+'，各层电子数'+layers.join('、')+'" viewBox="0 0 '+width+' 136"><circle cx="34" cy="68" r="25"/><text x="34" y="76">+'+z+'</text>'+arc+'</svg>';
}
function buildTable(){
  $('#topic-links').innerHTML=Object.entries(TOPICS).map(([key,topic])=>
    '<button class="topic-link '+key+'" data-topic="'+key+'" aria-haspopup="dialog" aria-controls="topic">'+
    '<i></i><b>'+categories[key]+'</b><span>'+topic.label+'</span>'+icon('right')+'</button>').join('');
  $('#other-keys').innerHTML=Object.entries(categories).filter(([key])=>!TOPICS[key]).map(([k,label])=>'<button class="legend-key '+k+'" '+
    (series[k]?'data-series="'+k+'" aria-expanded="false" aria-controls="row-'+k+'"':'data-category="'+k+'" aria-pressed="false"')+'><i></i>'+label+(series[k]?icon('down'):'')+'</button>').join('');
  let layout='<div class="corner" aria-label="周期与族"><span>族</span><span>周期</span></div>';
  for(let i=1;i<=18;i++)layout+='<button class="axis col-label" data-group="'+i+'" style="grid-column:'+(i+1)+';grid-row:1"></button>';
  for(let i=1;i<=7;i++)layout+='<button class="axis row-label" data-period="'+i+'" title="第'+hanNum[i]+'周期" style="grid-column:1;grid-row:'+(i+1)+'">'+i+'</button>';
  for(const [cat,[start,end,line]] of Object.entries(series)){
    const label=start+'–'+end+' '+categories[cat];
    layout+='<button class="series '+cat+'" data-series="'+cat+'" aria-label="'+label+'" title="展开'+categories[cat]+'" aria-controls="row-'+cat+'" aria-expanded="false" style="grid-column:4;grid-row:'+line+'"><b>'+start+'–'+end+'</b><span>'+categories[cat]+icon('down')+'</span></button>';
  }
  function cell(e,col,row){
    return '<button class="element '+e.category+'" style="grid-column:'+col+';grid-row:'+row+'" data-z="'+e.z+'" aria-label="'+e.z+' '+e.name+' '+e.symbol+'" tabindex="'+(e.z===17?0:-1)+'"><sup>'+e.z+'</sup><b>'+e.symbol+'</b><span class="cn">'+cn(e)+'</span><span class="mass">'+e.mass+'</span></button>';
  }
  for(const e of ELEMENTS)if(e.group)layout+=cell(e,e.group+1,e.period+1);
  for(const [cat,[start,end]] of Object.entries(series)){
    layout+='<div class="series-row" role="group" aria-label="'+categories[cat]+'" id="row-'+cat+'" hidden>'+
      '<button class="series-title '+cat+'" data-series="'+cat+'" aria-expanded="false" aria-label="收起'+categories[cat]+'"><i></i>'+categories[cat]+'<span>'+start+'–'+end+'</span>'+icon('down')+'</button>';
    for(let z=start;z<=end;z++)layout+=cell(zEl(z),z-start+5,1);
    layout+='</div>';
  }
  periodic.insertAdjacentHTML('beforeend',layout);
  $$('.element').forEach(el=>byZ.set(+el.dataset.z,el));
}
function setSeries(cat,open){
  if(open)expanded.add(cat);else expanded.delete(cat);
  const row=$('#row-'+cat);
  row.hidden=!open;
  $$('[data-series="'+cat+'"]').forEach(b=>{
    b.setAttribute('aria-expanded',open);
    b.title=(open?'收起':'展开')+categories[cat];
  });
  periodic.style.setProperty('--rows',7+expanded.size);
  periodic.classList.toggle('has-series',expanded.size>0);
  if(!open && pinned.category===cat)selectCell(zEl(series[cat][0]-1));
  showPreview(pinned);
}
// A is chosen for a *particular* nuclide. Never derive it by rounding e.mass.
const chosen=new Map();
const massNumber=e=>chosen.get(e.symbol)??NUCLIDES[e.symbol][0];
// Only include examples used in school chemistry. A charge belongs to an ion,
// and never appears on the neutral atom or on the molecular formula.
const ions={
  H:[1],Li:[1],O:[-2],F:[-1],Na:[1],Mg:[2],Al:[3],S:[-2],Cl:[-1],
  K:[1],Ca:[2],Fe:[2,3],Cu:[2],Zn:[2],Br:[-1],Ag:[1],I:[-1],Ba:[2]
};
function particle(e,q=0){
  const a=massNumber(e);
  const charge=q?(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'−'):'';
  const label=e.name+'-'+a+'，质子数 '+e.z+(q?'，电荷 '+charge:'，中性原子');
  // Use separate stacked prescripts so two- and three-digit numbers share
  // the same right edge. Superscript charge has its own column.
  return '<span class="notation" role="img" aria-label="'+label+'">'+
    '<span class="pre-index"><sup>'+a+'</sup><sub>'+e.z+'</sub></span>'+
    '<span class="nuclide-symbol">'+e.symbol+'</span>'+
    (q?'<sup class="charge">'+charge+'</sup>':'')+'</span>';
}
function focusCard(e){
  return '<span class="element-sample '+e.category+'"><span>'+e.z+'</span><strong>'+e.symbol+'</strong></span>';
}
function pair(e,full=false){
  const charges=ions[e.symbol]||[];
  const data=[0,...(full?charges:charges.slice(0,1))];
  return '<span class="particles">'+data.map(q=>{
    const caption=q?(full&&e.symbol==='Fe'?(q===2?'亚铁离子':'铁离子'):'离子示例'):'原子示例';
    return '<span class="specimen">'+particle(e,q)+'<small>'+caption+'</small></span>';
  }).join('')+'</span>';
}
function massText(e){
  return '<span class="atomic-weight">'+massLabel(e)+' <b>'+e.mass+'</b></span>';
}
// Keep element abundance separate from properties of the pure substance.
function quickFact(e){
  const record=METAL_RECORDS[e.symbol],substance=SUBSTANCES[e.symbol];
  if(!record&&!substance)return '';
  const label=record?'金属之最':'单质 <b>'+substance.formula+'</b>';
  const text=record||substance.fact;
  const source=record?'必修二 第 3 页':substance.source;
  return '<span class="substance-line"><strong>'+label+'</strong><span>'+text+'</span><small>'+source+'</small></span>';
}
function previewInfo(e){
  const place=[periodName(e),groupName(e)];
  if(e.group)place.push('<span class="place-category">'+categories[e.category]+'</span>');
  const a=massNumber(e);
  return '<span class="overview" id="preview-details"><span class="focus-body">'+focusCard(e)+
    '<span class="preview-copy"><span class="preview-title"><strong>'+cn(e)+'</strong><span>'+e.en+'</span></span>'+
    '<span class="place">'+place.join('<i></i>')+'</span>'+massText(e)+'</span>'+
    '<span class="nuclide-peek">'+pair(e)+
    '<span class="particle-stats"><span>质量数 <b>'+a+'</b></span><span>质子数 <b>'+e.z+'</b></span></span></span></span>'+
    quickFact(e)+'<span class="more-indicator">'+icon('arrow')+'</span></span>';
}
function particleDetails(e){
  const a=massNumber(e);
  return pair(e,true)+'<div class="metrics"><div>质量数 A<b>'+a+'</b></div><div>质子数 Z<b>'+e.z+'</b></div><div>中子数 N<b>'+(a-e.z)+'</b></div></div>'+
    '<p>左上角写质量数，左下角写质子数。'+(ions[e.symbol]?'离子右上角标出所带电荷。':'中子数等于质量数减去质子数。')+'</p>';
}
function nuclideCard(e){
  const list=NUCLIDES[e.symbol];
  const toggles=list.length>1?'<div class="isotopes" role="group" aria-label="选择示例核素">'+
    list.map(a=>'<button data-isotope="'+a+'" aria-label="'+e.name+'-'+a+'" aria-pressed="'+(massNumber(e)===a)+'">'+e.symbol+'-'+a+'</button>').join('')+'</div>':'';
  return '<section class="isotope-card"><div class="isotope-head"><h4>核素示例</h4>'+toggles+'</div><div class="nuclide-data" aria-live="polite">'+particleDetails(e)+'</div></section>';
}

function showPreview(e,force=false){
  if(!e||(active===e&&!force))return;
  byZ.get(active?.z)?.classList.remove('active');
  active=e;
  byZ.get(e.z)?.classList.add('active');
  preview.innerHTML=previewInfo(e);
  preview.setAttribute('aria-label','查看'+e.name+'的知识卡');
}
function matches(e){
  if(!filter)return true;
  if(filter.key==='core')return e.z<=20;
  if(filter.key==='group'&&oldGroups&&filter.value>=8&&filter.value<=10)return e.group>=8&&e.group<=10;
  return e[filter.key]===filter.value;
}
function filterTable(key,value){
  filter=key&&!(filter?.key===key&&filter.value===value)?{key,value}:null;
  const selected=ELEMENTS.filter(matches);
  for(const e of ELEMENTS)byZ.get(e.z).classList.toggle('muted',!matches(e));
  $$('.series').forEach(b=>b.classList.toggle('muted',!matches(zEl(series[b.dataset.series][0]))));
  $('#focus20').setAttribute('aria-pressed',filter?.key==='core');
  $$('[data-category]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===filter?.value));
  $$("[data-topic]").forEach(b=>b.classList.toggle("highlighted",filter?.key==="category"&&filter.value===b.dataset.topic));
  $$('.axis').forEach(b=>{
    const n=+(b.dataset.group||b.dataset.period);
    const isCol='group'in b.dataset;
    b.setAttribute('aria-pressed',filter?.key===(isCol?'group':'period')&&(filter.value===n||(isCol&&oldGroups&&legacy[filter.value]==='Ⅷ'&&legacy[n]==='Ⅷ')));
  });
  let label='';
  if(filter){
    label=({period:periodName(selected[0]),group:groupName(selected[0]),category:categories[value],core:'前 20 号'})[filter.key];
  }
  $('#guide-copy').textContent=filter?label+' · 共 '+selected.length+' 种元素':'点击元素查看知识卡';
  $('.guide-extra').hidden=!!filter;
  $('#clear-filter').hidden=!filter;
  if(!matches(pinned))selectCell(selected[0]);
  else showPreview(pinned);
}
function selectCell(e,scroll=false){
  if(!matches(e))filterTable(null);
  if(series[e.category]&&!expanded.has(e.category))setSeries(e.category,true);
  byZ.get(pinned.z).tabIndex=-1;
  pinned=e;
  const btn=byZ.get(e.z);
  btn.tabIndex=0;
  showPreview(e);
  if(scroll)btn.scrollIntoView({block:'nearest',inline:'center'});
}

function linkedElements(e){
  if(LESSONS[e.symbol])return LESSONS[e.symbol].related.map(s=>elBySymbol[s]);
  return ELEMENTS.filter(a=>a.z!==e.z&&(e.group?a.group===e.group:e.category===a.category)).sort((a,b)=>Math.abs(a.z-e.z)-Math.abs(b.z-e.z)).slice(0,3);
}
function recordNote(e){
  const record=METAL_RECORDS[e.symbol];
  if(!record)return '';
  const siblings=Object.keys(METAL_RECORDS).map(symbol=>{
    const s=elBySymbol[symbol];
    return '<button class="chip" data-related="'+s.z+'" '+(e===s?'aria-current="true" disabled':'')+'>'+cn(s)+'</button>';
  }).join('');
  return '<section class="card-lesson record-note"><h4>金属之最<span>必修二 第 3 页 · 资料库</span></h4><p>'+record+'</p>'+
    '<div class="records" role="group" aria-label="同页金属之最">'+siblings+'</div></section>';
}
function showCard(e,scroll=false){
  if(!e)return;
  closeSearch();
  selectCell(e,scroll);
  const lesson=LESSONS[e.symbol];
  const relatives=linkedElements(e);
  const identity='<div class="card-top">'+focusCard(e)+'<div><h3>'+cn(e)+' <span>'+e.en+'</span></h3><p>'+periodName(e)+'　'+groupName(e)+(e.group?'　'+categories[e.category]:'')+'</p>'+massText(e)+'</div></div>';
  const particles=nuclideCard(e);
  const drawing=e.z<=20?'<details class="mini-drawing"><summary>原子结构示意图 '+icon('down')+'</summary>'+atomSVG(e.z,e.shells)+'</details>':'';
  const substance=SUBSTANCES[e.symbol];
  const note=(title,fact,source)=>'<section class="card-lesson"><h4>'+title+'<span>'+source+'</span></h4><p>'+fact+'</p></section>';
  const learn=recordNote(e)+(substance?note('单质　'+substance.formula,substance.fact,substance.source):'')+
    (lesson?.fact?note('教材知识',lesson.fact,lesson.source):'');

  const related='<section class="related"><h4>'+(lesson?'关联元素':e.group?'同族元素':'同系列元素')+'</h4><div>'+relatives.map(r=>'<button class="chip" data-related="'+r.z+'">'+r.symbol+' '+cn(r)+'</button>').join('')+'</div></section>';
  $('.sheet-content').innerHTML=identity+particles+learn+drawing+related;
  $('.sheet-footer').innerHTML='<button data-relative="-1" '+(e.z===1?'disabled':'')+'>'+icon('left')+' '+(e.z===1?'上一元素':zEl(e.z-1).symbol+' '+cn(zEl(e.z-1)))+'</button><small>'+e.z+' / 118</small><button data-relative="1" '+(e.z===118?'disabled':'')+'>'+(e.z===118?'下一元素':zEl(e.z+1).symbol+' '+cn(zEl(e.z+1)))+' '+icon('right')+'</button>';
  if(!sheet.open)sheet.showModal();
  $('.sheet-content').scrollTop=0;
}
const topicDialog=$('#topic');
function openTopic(key){
  const topic=TOPICS[key];
  topicDialog.className=key;
  topicDialog.dataset.key=key;
  $('#topic-title').textContent=categories[key]+' · '+topic.label;
  $('#topic-source').textContent=topic.source;
  const highlighted=filter?.key==='category'&&filter.value===key;
  $('#topic-filter').innerHTML=(highlighted?'清除高亮':'高亮'+categories[key])+icon('arrow');
  $('.topic-content').innerHTML=topic.content;
  if(topic.examples)selectExample(topic.initial);
  topicDialog.showModal();
  $('.topic-content').scrollTop=0;
}
function selectExample(id){
  const topic=TOPICS[topicDialog.dataset.key];
  $$('#topic [data-example]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.example===id));
  $('#example-result').innerHTML=topic.examples[id];
}
topicDialog.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.example)selectExample(button.dataset.example);
  if(button.id==='topic-filter'){
    topicDialog.close();
    filterTable('category',topicDialog.dataset.key);
    byZ.get(pinned.z).scrollIntoView({block:'nearest',inline:'center'});
  }
});

function setDisplay(open){
  $('#settings').hidden=!open;
  $('#display').setAttribute('aria-expanded',open);
}
function updatePrefs(){
  periodic.classList.toggle('no-name',!$('#show-name').checked);
  periodic.classList.toggle('with-mass',$('#show-mass').checked);
  oldGroups=$('input[name=group]:checked').value==='legacy';
  $$('.col-label').forEach(b=>{
    const n=+b.dataset.group;
    const label=oldGroups?legacy[n]:n;
    b.textContent=label;
    b.title=oldGroups?label+' 族':'第 '+n+' 族';
    b.setAttribute('aria-label',b.title);
  });
  persist('display',{name:$('#show-name').checked,mass:$('#show-mass').checked,legacy:oldGroups});
  showPreview(active,true);
  if(filter?.key==='group')filterTable(null);
}
let hits=[],cursor=-1;
const results=$('#results');
function closeSearch(){
  results.hidden=true;
  cursor=-1;
  query.setAttribute('aria-expanded','false');query.removeAttribute('aria-activedescendant');
}
function chooseHit(n){
  const e=hits[n];
  if(!e)return;
  query.value='';query.blur();
  setDisplay(false);showCard(e,true);
}
function findMatches(){
  const q=query.value.trim().toLowerCase();
  if(!q){closeSearch();return}
  const rank=e=>[e.name,e.symbol.toLowerCase(),String(e.z),e.en.toLowerCase()].includes(q)?0: e.symbol.toLowerCase().startsWith(q)?1: e.en.toLowerCase().startsWith(q)?2:String(e.z).startsWith(q)?3:99;
  hits=ELEMENTS.filter(e=>rank(e)<99).sort((a,b)=>rank(a)-rank(b)).slice(0,6);
  cursor=hits.length?0:-1;
  results.innerHTML=hits.length?hits.map((e,n)=>'<button role="option" id="hit-'+n+'" aria-selected="'+(n===0)+'" class="hit '+e.category+'" data-hit="'+n+'"><b>'+e.symbol+'</b>'+cn(e)+'<span>'+e.en+'</span><small>'+e.z+'</small></button>').join(''):'<p>没有找到该元素</p>';
  results.hidden=false;query.setAttribute('aria-expanded','true');
  if(hits.length)query.setAttribute('aria-activedescendant','hit-0');
}
query.addEventListener('input',e=>{if(!e.isComposing)findMatches()});
query.addEventListener('compositionend',findMatches);
query.addEventListener('focus',findMatches);
query.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){query.blur();closeSearch();return}
  if(results.hidden||!hits.length)return;
  if(e.key==='Enter'){e.preventDefault();chooseHit(cursor);return}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();
    cursor=(cursor+(e.key==='ArrowDown'?1:hits.length-1))%hits.length;
    $$('.hit').forEach((b,i)=>b.setAttribute('aria-selected',i===cursor));
    query.setAttribute('aria-activedescendant','hit-'+cursor);
  }
});
results.addEventListener('click',e=>{const b=e.target.closest('[data-hit]');if(b)chooseHit(+b.dataset.hit)});
document.addEventListener('click',e=>{
  if(!e.target.closest('.search-box'))closeSearch();
  if(!e.target.closest('.display-box'))setDisplay(false);
});
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.search-box'))closeSearch();
  if(!e.target.closest('.display-box'))setDisplay(false);
});
document.addEventListener('keydown',e=>{
  if(!$('#intro').hidden||e.isComposing||e.defaultPrevented)return;
  if(sheet.open){
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')showCard(zEl(pinned.z+(e.key==='ArrowLeft'?-1:1)));
    return;
  }
  if($('#source-dialog').open||topicDialog.open)return;
  if(e.key==='Escape'){
    if(!$('#settings').hidden){setDisplay(false);$('#display').focus()}
    else if(e.target!==query)filterTable(null);
  }
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.target.matches('input,textarea')){
    e.preventDefault();query.focus();query.select();
  }
});
function bindTable(){
  const compact=matchMedia('(max-width: 800px)');
  const attach=()=>{
    query.placeholder=compact.matches?'名称、符号或序号':'搜索名称、符号或序号';
    if(compact.matches)$('#small-preview').append(preview);
    else periodic.prepend(preview);
  };
  compact.addEventListener('change',attach);attach();
  function zoom(on){
    periodic.classList.toggle('zoomed',on);
    $('#zoom').setAttribute('aria-pressed',on);
    $('#zoom').innerHTML=icon(on?'collapse':'expand')+'<span>'+(on?'查看全表':'放大查看')+'</span>';
    const area=$('#period-scroll');
    const cell=byZ.get(pinned.z);
    area.scrollLeft=on?cell.offsetLeft-(area.clientWidth-cell.offsetWidth)/2:0;
  }
  $('#table-view').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    const d=b.dataset;
    if(d.z){
      if(e.pointerType==='touch'&&pinned.z!==+d.z)selectCell(zEl(+d.z));
      else showCard(zEl(+d.z));
    }
    else if(d.period)filterTable('period',+d.period);
    else if(d.group)filterTable('group',+d.group);
    else if(d.series){
      const opening=!expanded.has(d.series);
      if(opening&&!matches(zEl(series[d.series][0])))filterTable(null);
      if(!opening&&b.classList.contains('series-title'))$('.series.'+d.series).focus({preventScroll:true});
      setSeries(d.series,opening);
    }
    else if(d.topic)openTopic(d.topic);
    else if(d.category)filterTable('category',d.category);
    else if(b.id==='zoom')zoom(!periodic.classList.contains('zoomed'));
    else if(b.id==='focus20')filterTable('core',20);
    else if(b.id==='clear-filter')filterTable(null);
    else if(b.id==='preview')showCard(active);
    else if(b.id==='display')setDisplay($('#settings').hidden);
    else if(b.id==='notes')$('#source-dialog').showModal();
  });
  periodic.addEventListener('pointermove',ev=>{
    const b=ev.target.closest('.element');if(!b||ev.pointerType==='touch'||sheet.open||!$('#intro').hidden)return;
    const e=zEl(+b.dataset.z);
    if(matches(e))showPreview(e);
  });
  periodic.addEventListener('pointerleave',()=>{if(!sheet.open)showPreview(pinned)});
  periodic.addEventListener('focusin',ev=>{
    const b=ev.target.closest('.element');
    if(b&&!sheet.open)showPreview(zEl(+b.dataset.z));
  });
  periodic.addEventListener('keydown',ev=>{
    const b=ev.target.closest('.element');
    if(!b||!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(ev.key))return;
    ev.preventDefault();
    const pos=(btn)=>[parseInt(btn.style.gridColumnStart),btn.parentNode===periodic?parseInt(btn.style.gridRowStart):zEl(+btn.dataset.z).period+4];
    const [x,y]=pos(b),v=ev.key==='ArrowDown'||ev.key==='ArrowUp',dir=['ArrowRight','ArrowDown'].includes(ev.key)?1:-1;
    const valid=Array.from(byZ.values()).filter(t=>{
      if(t.parentNode.hidden)return false;
      const [xx,yy]=pos(t);return v?(x===xx&&(yy-y)*dir>0):(y===yy&&(xx-x)*dir>0)
    }).sort((a,b)=>dir*(pos(a)[v?1:0]-pos(b)[v?1:0]));
    if(valid.length){selectCell(zEl(+valid[0].dataset.z));valid[0].focus()}
  });
  $('#settings').addEventListener('change',ev=>{
    updatePrefs();
    if(compact.matches&&ev.target.id==='show-mass'&&ev.target.checked)zoom(true);
  });
  $('#close-sheet').onclick=()=>sheet.close();
  sheet.addEventListener('close',()=>{
    // A dialog restores focus to its opener, even if we moved to another
    // element via related links. Keep the last element visible on return.
    if(sheet.open)return;
    if(document.activeElement?.matches('.element'))byZ.get(pinned.z).focus({preventScroll:true});
    showPreview(pinned);
  });
  sheet.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.isotope){
      chosen.set(pinned.symbol,+b.dataset.isotope);
      sheet.querySelectorAll('[data-isotope]').forEach(t=>t.setAttribute('aria-pressed',t===b));
      sheet.querySelector('.nuclide-data').innerHTML=particleDetails(pinned);
      showPreview(pinned,true);
    }
    if(b.dataset.related)showCard(zEl(+b.dataset.related),true);
    if(b.dataset.relative)showCard(zEl(pinned.z+(+b.dataset.relative)),true);
  });
  for(const d of $$('dialog'))d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
  const expand=$('#expand');
  function fitIcon(){
    const wide=!!document.fullscreenElement||document.body.classList.contains('reading');
    expand.innerHTML=icon(wide?'collapse':'expand');
    expand.title=wide?'退出全屏':'全屏显示';
    expand.setAttribute('aria-label',expand.title);
  }
  expand.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(document.body.classList.contains('reading')){document.body.classList.remove('reading');fitIcon();return}
    try{await document.documentElement.requestFullscreen()}catch{document.body.classList.add('reading');fitIcon()}
  };
  document.addEventListener('fullscreenchange',fitIcon);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('reading');fitIcon()}});
}
buildTable();
bindTable();
const prefs=readStorage('display',{});
$('#show-name').checked=prefs.name!==false;
$('#show-mass').checked=!!prefs.mass;
if(prefs.legacy)$('[value=legacy]').checked=true;
updatePrefs();
