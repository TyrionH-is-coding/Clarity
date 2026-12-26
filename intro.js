(()=>{
  const intro=document.getElementById('intro'),app=document.getElementById('app');
  const home=document.querySelector('.identity'),title=intro.querySelector('.film-title');
  const skip=document.getElementById('skip-intro'),frame=intro.querySelector('.film-center');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  home.innerHTML=clarityMark('home');
  title.innerHTML=clarityMark('title',true);
  const grid=[['Li',3],['Be',4],['B',5],['C',6],['N',7],['O',8],['F',9],['Ne',10],['Na',11],['Mg',12],['Al',13],['Si',14],['P',15],['S',16],['Cl',17],['Ar',18],['K',19],['Ca',20],['Ga',31],['Ge',32],['As',33],['Se',34],['Br',35],['Kr',36]];
  intro.querySelector('.film-grid').innerHTML=grid.map(([sym,z])=>'<div><small>'+z+'</small>'+sym+'</div>').join('');
  let cleanup,transition,ending,timer,lastActive;
  function finish(){
    clearTimeout(timer);clearTimeout(ending);
    transition?.cancel();transition=null;
    intro.hidden=true;
    intro.classList.remove('leaving','still');
    app.inert=false;
    if(cleanup)cleanup();
    cleanup=null;
    document.documentElement.classList.remove('in-film');
    if(lastActive) lastActive.focus({preventScroll:true});
  }
  function goHome(){
    if(intro.hidden)return;
    const target=home.querySelector('svg').getBoundingClientRect(), source=frame.getBoundingClientRect();
    intro.classList.add('leaving');
    if(!reduce.matches&&frame.animate){
      const t='translate('+(target.left-source.left)+'px,'+(target.top-source.top)+'px) scale('+(target.width/source.width)+')';
      transition=frame.animate([{transform:'none'},{transform:t}],{duration:660,easing:'cubic-bezier(.57,.03,.17,1)',fill:'forwards'});
    }
    ending=setTimeout(finish,720);
  }
  function play(manual){
    if(!intro.hidden)return;
    lastActive=manual?document.activeElement:null;
    app.inert=true;
    document.documentElement.classList.add('in-film');
    intro.classList.toggle('still',reduce.matches);
    intro.hidden=false;
    if(manual)skip.focus({preventScroll:true});
    timer=setTimeout(goHome,reduce.matches?1800:3940);
    if(!reduce.matches&&window.startMist){
      try{cleanup=startMist(document.getElementById('mist'))}catch(err){console.warn('Using soft light backdrop',err)}
    }
    try{sessionStorage.setItem('clarity:seen','1')}catch{}
  }
  document.querySelectorAll('[data-replay]').forEach(el=>el.addEventListener('click',()=>play(true)));
  intro.addEventListener('click',finish);
  document.addEventListener('keydown',e=>{
    if(intro.hidden)return;
    if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();finish()}
    else if(e.key==='Tab'){e.preventDefault();skip.focus()}
  });
  let seen=false;
  try{seen=sessionStorage.getItem('clarity:seen')==='1'}catch{}
  const auto=new URLSearchParams(location.search).get('intro');
  if((!seen&&auto!=='0'&&!reduce.matches)||auto==='1') play(false);
})();
