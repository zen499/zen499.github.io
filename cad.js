function viewer(canvas,hero=false){
const T=THREE,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,30),r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
const model=new T.Group();scene.add(model);
const decode=(s,arr)=>{let data=atob(s),buf=new Uint8Array(data.length);for(let i=0;i<data.length;i++)buf[i]=data.charCodeAt(i);return new arr(buf.buffer)};
let az,el,id,zoom=1,angle=90,mesh,orig,edge;
let views={'33':[-1.04,.58],'29':[-.92,.77],'48':[.85,.55],'58':[-1.07,.48],'11':[-1.11,.88],'00':[-1.06,.49]};
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const ratio=hero?1:Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)){r.setPixelRatio(ratio);r.setSize(w,h,false)}
 const s=(hero?.61:id==='33'?.94:id==='58'?.62:.76)/zoom;
 cam.top=s*Math.max(1,h/w);cam.bottom=-cam.top;cam.right=s*Math.max(1,w/h);cam.left=-cam.right;cam.updateProjectionMatrix();
 cam.up.set(0,0,1);cam.position.set(5*Math.cos(el)*Math.cos(az),5*Math.cos(el)*Math.sin(az),5*Math.sin(el));cam.lookAt(0,0,0);
 r.render(scene,cam)
}
const vs='varying vec3 vN; void main(){vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
const fs=`varying vec3 vN;uniform vec3 tone;void main(){
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
 float b=dot(n,normalize(vec3(-.48,.76,.45)));
 float h=dot(n,normalize(vec3(-.5,.24,.8)));
 float spec=smoothstep(.86,.9,h)*.09+smoothstep(.94,.99,h)*.12;
 float rim=smoothstep(.73,.94,1.-n.z)*.13;
 float f=.55+.33*b+.10*n.z+.07*sin(12.*n.y+5.*n.x)+.06*smoothstep(.34,.38,n.x);
 gl_FragColor=vec4(tone*f+vec3(spec+rim),1.);
}`;
function set(n){
 id=n;[az,el]=views[n]||[-1.06,.73];zoom=1;angle=90;
 model.children.forEach(m=>{m.geometry.dispose();m.material.dispose()});model.clear();
 parts[n].forEach(([v,t,big],i)=>{
 const geo=new T.BufferGeometry(),pos=Float32Array.from(decode(v,Int16Array),x=>x/60000);
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(new T.BufferAttribute(decode(t,big?Uint32Array:Uint16Array),1));geo.computeVertexNormals();geo.computeBoundingBox();
 const sz=geo.boundingBox.getSize(new T.Vector3()).length();
 const tone=hero?(sz<.085?[.34,.40,.48]:i%11===0?[1.25,.49,.16]:i%5===0?[.48,.55,.65]:[1.02,1.07,1.12]):[.92,1.04,1.16];
 mesh=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,uniforms:{tone:{value:new T.Vector3(...tone)}}}));model.add(mesh);
 if(!hero&&pos.length<145000){orig=pos.slice();edge=new T.LineSegments(new T.EdgesGeometry(geo,22),new T.LineBasicMaterial({color:0x122031,transparent:true,opacity:.76}));model.add(edge)}
 });
 draw();
}
// Two opposite bends. Preserve arc length on the assumed neutral axis.
function fold(deg){
 if(id!=='33')return;
 angle=deg;
 const a=deg*Math.PI/180,arc=(.7366+1.5*.4)*Math.PI/2,L=11.5134,R=a?arc/a:0,geo=mesh.geometry,p=geo.attributes.position;
 for(let j=0;j<orig.length;j+=3){
 let y=orig[j+1]*32,z=orig[j+2]*32+1.75,sign=y<0?-1:1;
 let u=y*sign-L,v=z*sign;
 if(u<-.001)continue;
 const t=1.4866,straight=Math.max(0,v-t),phi=straight?Math.PI/2:Math.atan2(Math.max(0,u),t-v);
 const d=straight?t-u:t-Math.hypot(u,t-v),f=phi/(Math.PI/2),q=f*a;
 const U=(a?(R-(d-.15))*Math.sin(q):arc*f)+straight*Math.cos(a);
 const V=(a?R*(1-Math.cos(q))+(d-.15)*Math.cos(q)+.15:d)+straight*Math.sin(a);
 p.array[j+1]=sign*(L+U)/32;p.array[j+2]=(sign*V-1.75)/32;
 }
 p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();edge.geometry.dispose();edge.geometry=new T.EdgesGeometry(geo,22);draw();
}
function orbit(x,y,z=zoom){az=x;el=Math.max(-1.565,Math.min(1.565,y));zoom=z;draw()}
if(!hero){
 let last=null;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=[e.clientX,e.clientY]};
 canvas.onlostpointercapture=()=>last=null;
 canvas.onpointermove=e=>{if(!last)return;orbit(az-(e.clientX-last[0])*.011,el+(e.clientY-last[1])*.011);last=[e.clientX,e.clientY]};
 canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();orbit(az+(e.key==='ArrowRight'?.17:e.key==='ArrowLeft'?-.17:0),el+(e.key==='ArrowUp'?.17:e.key==='ArrowDown'?-.17:0))};
 new ResizeObserver(draw).observe(canvas)
}
return {set,fold,orbit,reset:()=>orbit(...(views[id]||[-1.06,.73]),1),scale:x=>orbit(az,el,Math.min(2.6,Math.max(.7,zoom*x))),flat:()=>orbit(-Math.PI/2,1.565,1)}
}

