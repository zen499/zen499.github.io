(function(){
'use strict';
const by=id=>document.getElementById(id), stage=by('assembly');
if(!stage)return;
const image=by('hero-img'), name=by('machine-name'), ex=by('explode'), previous=by('prev'), next=by('next');
const bar=document.createElement('div'), canvas=document.createElement('canvas');
bar.className='ax-bar';
bar.innerHTML='<span class="ax-hint"></span><input type="range" min="0" max="100" step="1" value="0" hidden><output hidden>0%</output><button type="button" class="ax-reset"></button>';
stage.parentElement.append(bar);stage.append(canvas);canvas.className='ax-stage';canvas.hidden=true;canvas.tabIndex=0;
const [hint,range,value,reset]=bar.children;
const views=[[-2.16,.52],[-2.24,-.81],[.86,.54]],labels=[['底部传动','Underside'],['顶板装配','Top plate'],['背面结构','Rear view']];
let index=0,az=views[0][0],el=views[0][1],amt=0,goal=0,paint=null,raf=0,anim=0,ptr=null,custom=false;
const useStill=()=>{image.src='assets/'+(goal?'assembly-open-'+index+'.webp':['base.png','top.png','reverse.png'][index]);};
function ui(){
 const en=document.documentElement.lang==='en',L=(a,b)=>en?b:a;
 range.hidden=value.hidden=!paint;canvas.hidden=!paint;image.hidden=!!paint;
 stage.classList.toggle('expanded',goal>0);
 ex.setAttribute('aria-pressed',String(goal>0));ex.textContent=goal?L('合拢','Assemble'):L('分解','Explode');
 name.textContent=(custom?L('自由视角','Orbit'):labels[index][Number(en)])+' · '+(goal?L('分组展开','Exploded'):L('214 个实体','214 solids'));
 previous.ariaLabel=L('上一视角','Previous view');next.ariaLabel=L('下一视角','Next view');
 hint.textContent=paint?L('拖动旋转','Drag to rotate'):L('切换视角','Switch view');
 reset.textContent=L('复位','Reset');range.ariaLabel=L('分解程度','Exploded distance');
 canvas.ariaLabel=L('翻转机构，拖动或按方向键旋转','Flip module. Drag or use arrow keys to rotate.');
 image.alt=L('翻转机构','Flip module')+' · '+name.textContent;
 if(!paint)useStill();
}
function tick(){
 range.value=Math.round(amt*100);value.textContent=range.value+'%';
 if(!raf&&paint)raf=requestAnimationFrame(()=>{raf=0;try{paint?.()}catch{fallback()}});
}
function slide(v){
 cancelAnimationFrame(anim);goal=v;ui();
 if(!paint||matchMedia('(prefers-reduced-motion: reduce)').matches){amt=v;tick();return}
 const start=performance.now(),from=amt;
 function move(now){
  const t=Math.min(1,Math.max(0,(now-start)/440));
  amt=from+(v-from)*(t*t*(3-2*t));tick();
  if(t<1)anim=requestAnimationFrame(move)
 }
 anim=requestAnimationFrame(move)
}
function pose(i){index=(3+i)%3;[az,el]=views[index];custom=false;ui();tick()}
ex.onclick=()=>slide(goal?0:1);next.onclick=()=>pose(index+1);previous.onclick=()=>pose(index-1);
reset.onclick=()=>{cancelAnimationFrame(anim);amt=goal=0;pose(0)};
range.oninput=()=>{cancelAnimationFrame(anim);goal=amt=+range.value/100;ui();tick()};
function rotate(dx,dy){
 az-=dx;el=Math.min(1.555,Math.max(-1.555,el+dy));
 if(!custom){custom=true;ui()}tick()
}
canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);ptr=e};
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>ptr=null;
canvas.onpointermove=e=>{if(!ptr||ptr.pointerId!==e.pointerId)return;rotate((e.clientX-ptr.clientX)*.011,(e.clientY-ptr.clientY)*.011);ptr=e};
canvas.onkeydown=e=>{
 const k={ArrowLeft:[.16,0],ArrowRight:[-.16,0],ArrowUp:[0,.14],ArrowDown:[0,-.14]}[e.key];
 if(k){e.preventDefault();rotate(...k)}if(e.key==='Home')reset.click();
};
function fallback(){cancelAnimationFrame(anim);amt=goal=goal>.5?1:0;paint=null;custom=false;ui()}
function offset(i){
 // CAD indices follow the exported body order. Keep the fixtures attached.
 if(i===191||i===192||i===155||i===174||(i>=156&&i<=157)||(i>=175&&i<=176))return[0,0,-.166];
 if(i>=9&&i<=33||i===50)return[0,0,-.071];
 if(i<7||i>=120&&i<=190||i>=51&&i<=95)return[0,0,-.11];
 if(i>=96&&i<=106)return[-.076,0,.008];
 if(i>=107&&i<=119)return[.076,0,.008];
 if(i>=193&&i<=200||i>=205||i>=41&&i<=43||i===46)return[0,0,.108];
 if(i>=201&&i<=204)return[0,i===201||i===203?.08:-.08,.004];
 return[0,0,.005]
}
function activate(data,T,gl){
 if(!data||data.length!==214)return;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,12);
 const decode=(s,C)=>{const raw=atob(s),a=new Uint8Array(raw.length);for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);return new C(a.buffer)};
 const xyz=s=>Float32Array.from(decode(s,Int16Array),v=>v/60000);
 const vs='varying vec3 n;void main(){n=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const fs='varying vec3 n;uniform vec3 tone;void main(){vec3 N=normalize(cross(dFdx(n),dFdy(n)));float d=dot(N,normalize(vec3(-.48,.76,.45)));float h=dot(N,normalize(vec3(-.5,.24,.8)));float s=smoothstep(.84,.98,h)*.19+smoothstep(.76,.96,1.-N.z)*.11;gl_FragColor=vec4(tone*(.58+.305*d+.08*N.z+.07*sin(12.*N.y+5.*N.x)+.045*smoothstep(.34,.38,N.x))+s,1.);}';
 const mats=[[.39,.48,.57],[1.3,.53,.2],[.49,.56,.68],[1.01,1.065,1.12]].map(t=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,uniforms:{tone:{value:new T.Vector3(...t)}}}));
 const bodies=data.map(([p,f,h,size],i)=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(xyz(p),3));geo.setIndex(new T.BufferAttribute(decode(f,Uint16Array),1));
  geo.rotateX(-Math.PI/2);
  const m=new T.Mesh(geo,mats[size<.085?0:i%11===0?1:i%5===0?2:3]);m.frustumCulled=false;scene.add(m);
  return [m,xyz(h),offset(i)]
 });
 window.flipAssembly=null;
 let oldW,oldH;
 cam.up.set(0,0,1);
 paint=()=>{
  const w=stage.clientWidth,H=stage.clientHeight;if(!w||!H)return;
  if(oldW!==w||oldH!==H){renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setSize(w,H,false);oldW=w;oldH=H}
  const sa=Math.sin(az),ca=Math.cos(az),se=Math.sin(el),ce=Math.cos(el);
  cam.position.set(4*ce*ca,4*ce*sa,4*se);cam.lookAt(0,0,0);
  let l=9,r=-9,b=9,t=-9;
  for(const [m,h,[x,y,z]] of bodies){
   const X=x*amt,Y=y*amt,Z=z*amt;
   m.position.set(X,Y,Z);
   for(let i=0;i<h.length;i+=3){
    const a=h[i]+X,c=h[i+2]+Y,d=-h[i+1]+Z;
    const u=c*ca-a*sa,v=d*ce-(a*ca+c*sa)*se;
    l=Math.min(u,l);r=Math.max(u,r);t=Math.max(v,t);b=Math.min(v,b);
   }
  }
  const k=Math.max((r-l)/w,(t-b)/H)*.545;
  cam.left=(r+l)*.5-w*k;cam.right=(r+l)*.5+w*k;cam.top=(t+b)*.5+H*k;cam.bottom=(t+b)*.5-H*k;
  cam.updateProjectionMatrix();renderer.render(scene,cam)
 };
 canvas.addEventListener('webglcontextlost',fallback,{once:true});
 new ResizeObserver(tick).observe(stage);ui();tick()
}
stage.classList.add('ax-ready');
new MutationObserver(ui).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
ui();
try{
 const gl=window.THREE&&canvas.getContext('webgl2',{alpha:true,antialias:true});
 if(!gl)return;
 const source=document.createElement('script');source.src='assets/assembly-data.js';source.async=true;
 source.onload=()=>{try{activate(window.flipAssembly,window.THREE,gl)}catch{fallback()}};
 source.onerror=fallback;document.head.appendChild(source);
}catch{fallback()}
})();
