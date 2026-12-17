(() => {
 const rail=document.getElementById('outline9');
 if(!rail)return;
 const menuButton=document.getElementById('menu'),closeButton=document.getElementById('hide9'),shade=document.getElementById('shade9');
 const media=window.matchMedia('(max-width:1100px)');
 const links=Array.from(rail.querySelectorAll('a')).map(a=>({a,t:document.getElementById(a.hash.slice(1))})).filter(x=>x.t);
 let active=null,waiting=false;
 function bringIntoView(a){
  if(!a||!rail.clientHeight)return;
  const box=a.getBoundingClientRect(),bounds=rail.getBoundingClientRect();
  if(box.top<bounds.top+6)rail.scrollTop-=bounds.top-box.top+44;
  else if(box.bottom>bounds.bottom-10)rail.scrollTop+=box.bottom-bounds.bottom+46;
 }
 function mark(){
  waiting=false;
  const last=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  const threshold=Math.min(195,Math.max(105,innerHeight*.18));
  let current=links[0];
  for(const x of links)if(x.t.getBoundingClientRect().top<threshold)current=x;
  if(last)current=links[links.length-1];
  if(active===current)return;
  active=current;
  for(const {a} of links){
   const on=a===current.a;
   a.classList.toggle('active9',on);
   if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
   if(a.classList.contains('main9'))a.classList.toggle('on9',a.parentElement.contains(current.a));
  }
  if(!media.matches)bringIntoView(current.a);
 }
 function schedule(){if(!waiting){waiting=true;requestAnimationFrame(mark)}}
 function show(open,restore=false){
  const visible=!!open&&media.matches;
  document.body.classList.toggle('toc-open9',visible);
  menuButton.setAttribute('aria-expanded',String(visible));
  shade.hidden=!visible;
  const lock=visible;
  document.querySelectorAll('body>main,body>footer,body>header').forEach(el=>el.inert=lock);
  if(visible){closeButton.focus({preventScroll:true});bringIntoView(active?.a)}
  else if(restore)menuButton.focus({preventScroll:true});
 }
 menuButton.setAttribute('aria-controls','outline9');
 menuButton.onclick=()=>show(true);
 shade.onclick=closeButton.onclick=()=>show(false,true);
 rail.addEventListener('click',e=>{if(e.target.closest('a')&&media.matches)show(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shade.hidden)show(false,true)});
 media.addEventListener('change',()=>{show(false);active=null;schedule()});
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule);
 addEventListener('hashchange',schedule);
 addEventListener('load',schedule);
 mark();
})();
