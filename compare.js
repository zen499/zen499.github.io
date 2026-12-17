(()=>{
 const host=document.querySelector('#roller-demo');
 if(!host)return;
 const button=host.querySelector('.play-pair'),players=[...host.querySelectorAll('video')];
 let linked=false, adjusting=false;
 function setActive(value){linked=value;button.setAttribute('aria-pressed',String(value))}
 function stop(){setActive(false);players.forEach(v=>v.pause())}
 function align(){
   if(!linked||adjusting)return;
   const [a,b]=players;
   if(!a.paused&&!b.paused&&!a.seeking&&!b.seeking&&a.readyState>=3&&b.readyState>=3&&Math.abs(a.currentTime-b.currentTime)>.22){
     const ahead=a.currentTime>b.currentTime?a:b;
     if(ahead.seekable.length)ahead.currentTime=Math.min(a.currentTime,b.currentTime);
   }
 }
 button.addEventListener('click',()=>{
   if(linked){stop();return}
   adjusting=true;
   const start=players.every(v=>!v.ended&&v.paused)&&Math.abs(players[0].currentTime-players[1].currentTime)<.26?players[0].currentTime:0;
   setActive(true);
   for(const v of players){v.playbackRate=1;v.currentTime=start}
   Promise.all(players.map(v=>v.play())).then(()=>{adjusting=false;align()}).catch(()=>{adjusting=false;stop()});
 });
 for(const v of players){
   v.addEventListener('pause',()=>{if(linked&&!adjusting&&!v.ended)stop()});
   v.addEventListener('ended',()=>{if(players.every(v=>v.ended||v.paused))setActive(false)});
   v.addEventListener('timeupdate',align);
 }
})();
