(()=>{
const root=document.getElementById('simulation');
if(!root||!window.cartReplay)return;
const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],t=(zh,en)=>document.documentElement.lang==='en'?en:zh;
let data,frame=0,playing=false,last=0,fraction=0,raf,first=true;
const c=q('canvas'),g=c.getContext('2d'),slide=q('input'),start=q('.run'),clock=q('.time'),event=q('.eventmark');
const col={cart:'#145b77',person:'#db480e',other:'#898b98',ink:'#182b37',red:'#bb3526'};
function draw(){
 const w=c.clientWidth,h=c.clientHeight;if(!w||!h||!data)return;
 const px=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*px)||c.height!==Math.round(h*px)){c.width=Math.round(w*px);c.height=Math.round(h*px)}
 g.setTransform(px,0,0,px,0,0);g.fillStyle='#fbfcfc';g.fillRect(0,0,w,h);
 const a=data.frames,F=a[frame],pad=w>600?30:16,mini=w<560,chartY=h-(mini?86:105),top=10,bottom=chartY-21;
 let [l,r,b,u]=data.view;
 const margin=.25;l-=margin;r+=margin;b-=margin;u+=margin;
 const S=Math.min((w-2*pad)/(r-l),(bottom-top)/(u-b)),X=x=>w/2+(x-(r+l)/2)*S,Y=y=>(top+bottom)/2-(y-(u+b)/2)*S;
 function line(x,y,xx,yy,color,width=1,dash=[]){g.beginPath();g.setLineDash(dash);g.strokeStyle=color;g.lineWidth=width;g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();g.setLineDash([])}
 function dot(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.lineWidth=1.6;g.strokeStyle='#fff';g.stroke()}
 function txt(str,x,y,color,align='left'){g.fillStyle=color;g.textAlign=align;g.font=(mini?'10':'12')+'px Arial';g.fillText(str,x,y)}
 g.save();g.beginPath();g.rect(2,0,w-4,bottom+8);g.clip();
 for(let x=Math.ceil(l-8);x<r+8;x++)line(X(x),0,X(x),bottom+8,'#e8edef');
 for(let y=Math.floor(b-6);y<=u+6;y++)line(0,Y(y),w,Y(y),'#e8edef');
 for(const [x,yy,z,k,kind] of data.boxes){
  const width=(z-x)*S,height=(k-yy)*S;g.fillStyle=kind==='wall'?'#72838c':'#c5d1d5';g.fillRect(X(x),Y(k),width,height);g.strokeStyle='#97a6ae';g.lineWidth=1;g.strokeRect(X(x),Y(k),width,height);
  if(kind==='shelf'&&width>=13&&height>=14)for(let i=10;i<width;i+=13)line(X(x)+i,Y(k)+2,X(x)+i,Y(yy)-2,'#a5b7bd')
 }
 function trace(ix,limit,color,width,dash=[]){
  g.beginPath();g.lineJoin='round';g.lineCap='round';g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);
  for(let j=0;j<=limit;j++){const f=a[j];if(j===0)g.moveTo(X(f[ix]),Y(f[ix+1]));else g.lineTo(X(f[ix]),Y(f[ix+1]))}
  g.stroke();g.setLineDash([])
 }
 trace(4,a.length-1,'#deaa90',1.45,[3,5]);trace(1,a.length-1,'#91b9ce',1.45,[3,5]);
 trace(4,frame,col.person,2.4);trace(1,frame,col.cart,2.6);
 const [sec,x,y,yaw,tx,ty,d,v,lost,people]=F;
 line(X(x),Y(y),X(tx),Y(ty),lost?col.red:'#606d72',1.5,[4,4]);
 for(const p of people)dot(X(p[0]),Y(p[1]),Math.max(3,.21*S),col.other);
 dot(X(tx),Y(ty),Math.max(5,S*.23),col.person);
 g.save();g.translate(X(x),Y(y));g.rotate(-yaw);
 const m=Math.max(S,19);g.fillStyle=col.cart;g.fillRect(-.32*m,-.28*m,.7*m,.56*m);g.strokeStyle='white';g.lineWidth=1.2;g.strokeRect(-.32*m,-.28*m,.7*m,.56*m);
 line(-.04*m,-.11*m,.15*m,0,'white',1.6);line(-.04*m,.11*m,.15*m,0,'white',1.6);g.restore();g.restore();
 const L=mini?37:58,R=w-(mini?18:30),Z=h-22,xx=s=>L+(R-L)*s/data.duration,yy=d=>Z-d/7*(Z-chartY);
 line(0,chartY-12,w,chartY-12,'#dce3e5');
 for(const e of data.events){g.fillStyle='#fbe5d7';g.fillRect(xx(e.start),chartY,xx(e.end)-xx(e.start),Z-chartY)}
 line(L,yy(4.5),R,yy(4.5),'#bf7051',1,[4,4]);txt('4.5 m',L-5,yy(4.5)+3,'#a24a29','right');
 line(L,Z,R,Z,'#ccd8db');txt('0',L-5,Z+3,'#65757c','right');
 g.beginPath();a.forEach((f,k)=>k?g.lineTo(xx(f[0]),yy(f[6])):g.moveTo(xx(f[0]),yy(f[6])));g.strokeStyle=col.cart;g.lineWidth=1.9;g.stroke();
 [0,.25,.5,.75,1].forEach(k=>txt((k*data.duration).toFixed(k?1:0)+'s',xx(k*data.duration),h-6,'#65757c',k===1?'right':k?'center':'left'));
 line(xx(sec),chartY,xx(sec),Z,col.ink,1);dot(xx(sec),yy(d),4,col.person);
 clock.textContent=sec.toFixed(1)+' / '+data.duration.toFixed(1)+' s';
 q('.metric-d').textContent=d.toFixed(2)+' m';q('.metric-v').textContent=v.toFixed(2)+' m/s';
 q('.metric-seed').textContent=data.id+' · '+t('种子 ','Seed ')+data.seed;
 q('.metric-mark').textContent=lost?t('目标跟丢','Lost target'):data.mixed.some(e=>e[0]<=sec&&sec<e[1])?t('目标混淆','Identity mix-up'):t('跟随中','Tracking');
 q('.metric-mark').classList.toggle('warning',!!lost);
 slide.value=frame;slide.setAttribute('aria-valuetext',sec.toFixed(1)+' s');
}
function halt(){playing=false;cancelAnimationFrame(raf);start.setAttribute('aria-pressed','false')}
function step(now){if(!playing)return;fraction+=Math.min(.15,(now-last)/1000)*Number(q('select').value)/.1;last=now;if(fraction>=1){frame=Math.min(frame+Math.floor(fraction),data.frames.length-1);fraction%=1;draw()}if(frame>=data.frames.length-1)halt();else raf=requestAnimationFrame(step)}
function select(id){halt();data=window.cartReplay.replays.find(s=>s.id===id);
 all('[data-scene]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.scene===id));
 all('[data-observation]').forEach(el=>el.hidden=el.dataset.observation!==id);
 slide.max=data.frames.length-1;
 frame=Math.round(data.events.length?data.events[0].peakTime*10:data.frames.length*.52);first=true;
 event.hidden=!data.events.length;draw()}
all('[data-scene]').forEach(btn=>btn.onclick=()=>select(btn.dataset.scene));
start.onclick=()=>{if(playing){halt();return}if(first||frame===data.frames.length-1)frame=0;first=false;playing=true;last=performance.now();fraction=0;start.setAttribute('aria-pressed','true');draw();raf=requestAnimationFrame(step)};
slide.oninput=()=>{halt();first=false;frame=Number(slide.value);draw()};
event.onclick=()=>{halt();first=false;frame=Math.round(data.events[0].peakTime*10);draw()};
q('.restart').onclick=()=>{halt();first=false;frame=0;draw()};
new ResizeObserver(draw).observe(c);new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
select('S06')
})();
