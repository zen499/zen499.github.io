(()=>{
const el=document.getElementById('decks');
if(!el)return;
const one=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],cv=one('canvas'),image=one('.deck-still'),range=one('input'),space=one('.spacing'),panel=one('.deck-live');
let idx=0,s=.58,az=-2.23,elv=.54,paint,raf=0,grab,busy=false;
function tick(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(paint)paint()})}
function update(){
 all('[data-deck]').forEach((b,i)=>b.setAttribute('aria-pressed',idx===i));
 all('[data-fit]').forEach((b,i)=>b.hidden=i!==idx);
 image.src='assets/ev-cart-'+['flat','crate','rack'][idx]+'.png';
 range.value=Math.round(s*100);space.setAttribute('aria-pressed',s>0);tick()
}
function reset(){az=-2.23;elv=idx===2?.37:.54;s=0;update()}
function fallback(){paint=null;cv.hidden=true;image.hidden=false;panel.hidden=true;one('.deck-stills').hidden=false}
function setup(){
 const T=window.THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-500,500,500,-500,1,6000),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});
 r.setPixelRatio(Math.min(devicePixelRatio||1,1.8));cam.up.set(0,0,1);
 scene.add(new T.HemisphereLight(0xffffff,0xb5c7d0,1.03));
 for(const [x,y,z,k] of [[-2,-3,5,.68],[4,1,1,.35]]){const l=new T.DirectionalLight(0xfffbf8,k);l.position.set(x,y,z);scene.add(l)}
 function buf(str,T){const raw=atob(str),a=new Uint8Array(raw.length);for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);return new T(a.buffer)}
 const items=window.deckParts.map(([v,t],i)=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(buf(v,Int16Array),a=>a/50),3));
  geo.setIndex(new T.BufferAttribute(buf(t,Uint16Array),1));geo.computeVertexNormals();geo.computeBoundingBox();
  const tone=i===0?0x4f6979:i>=1&&i<=4||i===9?0xf56a28:i===7?0xa4b8c1:i>11?0x9cb9c9:0x647984;
  const part=new T.Mesh(geo,new T.MeshStandardMaterial({color:tone,roughness:.65,metalness:.12,side:T.DoubleSide}));
  part.add(new T.LineSegments(new T.EdgesGeometry(geo,28),new T.LineBasicMaterial({color:0x233a46,transparent:true,opacity:.43})));scene.add(part);
  return part
 });
 paint=()=>{
  const w=cv.clientWidth,h=cv.clientHeight;if(w<2||h<2)return;
  if(Math.abs(cv.width-w*r.getPixelRatio())>1||Math.abs(cv.height-h*r.getPixelRatio())>1)r.setSize(w,h,false);
  const box=new T.Box3();
  items.forEach((p,i)=>{p.visible=i<12||i===12+idx;if(!p.visible)return;
    p.position.z=(i<=6?0:i===9?105:i<=9?68:i<=11?109:154)*s;
    box.union(p.geometry.boundingBox.clone().translate(p.position))
  });
  const center=box.getCenter(new T.Vector3());
  cam.position.set(1400*Math.cos(az)*Math.cos(elv),1400*Math.sin(az)*Math.cos(elv),1400*Math.sin(elv)).add(center);cam.lookAt(center);cam.updateMatrixWorld();
  const fit=new T.Box3();items.forEach(p=>{if(!p.visible)return;
    const m=p.geometry.boundingBox;
    for(let j=0;j<8;j++){let v=new T.Vector3((j&1?m.max:m.min).x,(j&2?m.max:m.min).y,(j&4?m.max:m.min).z);fit.expandByPoint(v.add(p.position).applyMatrix4(cam.matrixWorldInverse))}
  });
  const size=fit.getSize(new T.Vector3()),o=fit.getCenter(new T.Vector3()),k=.56*Math.max(size.x/w,size.y/h);
  cam.left=o.x-w*k;cam.right=o.x+w*k;cam.top=o.y+h*k;cam.bottom=o.y-h*k;cam.updateProjectionMatrix();r.render(scene,cam)
 };
 cv.hidden=false;image.hidden=true;panel.hidden=false;one('.deck-stills').hidden=true;
 new ResizeObserver(tick).observe(cv);cv.addEventListener('webglcontextlost',fallback,{once:true});update();
}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY,az,elv]};
cv.onpointermove=e=>{if(!grab||!cv.hasPointerCapture(e.pointerId))return;az=grab[2]-(e.clientX-grab[0])*.011;elv=Math.min(1.53,Math.max(-1.53,grab[3]+(e.clientY-grab[1])*.011));tick()};
cv.onlostpointercapture=()=>{grab=null};
cv.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();az+=(e.key==='ArrowLeft'?.22:e.key==='ArrowRight'?-.22:0);elv=Math.max(-1.5,Math.min(1.5,elv+(e.key==='ArrowUp'?.15:e.key==='ArrowDown'?-.15:0)));tick()};
all('[data-deck]').forEach((b,i)=>b.onclick=()=>{idx=i;elv=i===2?.37:.54;update()});
range.oninput=()=>{s=range.value/100;update()};space.onclick=()=>{s=s>0?0:1;update()};one('.homeview').onclick=reset;
function init(){
 if(busy)return;busy=true;
 const js=document.createElement('script');
 js.src='assets/platform.js';js.onerror=fallback;js.onload=()=>{try{setup()}catch{fallback()}};document.head.appendChild(js)
}
update();if('IntersectionObserver' in window){const watch=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){watch.disconnect();init()}},{rootMargin:'650px'});watch.observe(el)}else init()
})();
