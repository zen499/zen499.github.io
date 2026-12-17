const $=id=>document.getElementById(id),qa=s=>[...document.querySelectorAll(s)];
let en=false,current='11',hero=0,model,fold,stamp=0;
const tr=s=>s.split('|')[en?1:0]||s.split('|')[0];
const nodes=localTexts;
function button(parent,txt,action){const b=document.createElement('button');b.textContent=txt;b.onclick=action;$(parent).appendChild(b);return b}
function menu(open){$('nav').classList.toggle('shown',open);$('menu').setAttribute('aria-expanded',open);$('menu').textContent=open?'×':'☰'}
$('menu').onclick=()=>menu(!$('nav').classList.contains('shown'));
$('nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function highlight(){
 const nav=qa(document.querySelector('.toc')?'.toc a':'nav a');let last=null;
 for(const link of nav)if($(link.hash.slice(1))?.getBoundingClientRect().top<220)last=link;
 if(window.scrollY+window.innerHeight>=document.body.scrollHeight-4)last=nav.at(-1);
 nav.forEach(a=>a.classList.toggle('active',a===last))
}
window.addEventListener('scroll',highlight,{passive:true});highlight();
function setupCAD(){
const questions={
 '11':['密集孔位怎么读？|How do you check a dense hole pattern?','这块顶板有 274 个几何面。把孔位坐标放进孔表，用剖面单独表达阶梯孔与槽深，再回到主视图核对基准。|This plate has 274 geometric faces. A coordinate table locates the holes. Sections show stepped bores and slot depths relative to the main view.'],
 '33':['两道反向折弯|Two opposing bends','成形图能给出板厚、内半径和槽位。展开时按中性层计算弧长。下方可以拖动观察展开过程。|Thickness, radii and slots come from the formed part. The bend length follows the neutral axis. Explore the unfolding below.'],
 '29':['安装面与折弯区|Mounting faces and bends','电机定位孔与四个安装孔共用一组基准。再从侧面核对翻边方向，避免将成形后的孔距直接照搬到展开图。|Check the center bore and four mounting holes against common datums, then verify flange orientation before developing the blank.'],
 '48':['两组孔如何对齐？|How do the holes align?','把气缸座翻到背面，观察两道长槽与安装孔的相对位置。剖视图补充阶梯深度，侧视图给出装配方向。|Rotate the mount to check the two slots relative to its fixing holes. Sections show recess depths and side views establish orientation.'],
 '58':['沿轴线检查配合|Checking the shaft','按轴肩梳理每一段配合直径，再检查端部螺纹和底孔。在端面与剖面之间交叉核对。|Read diameters from the shoulders, then cross-check end threads and tap drill features in section.'],
 '56':['框架怎么拆成零件？|From frame to components','八个实体组成一副框架。对照总长、型材截面和端部加工位置，再逐件检查下料要求。|Eight solids form the frame. Inspect overall lengths, profiles and end operations against the cutting list.']
};
const details={
'04':'沿直角转折把安装座分成两面。圆孔所在的端面给出气缸位置，另一侧长槽给出安装调整方向。|Read the two faces of the right-angle mount separately. The bore locates the cylinder and the slots define the adjustment direction.',
'05':'以中心孔为轴，分开读大圆柱外径、小凸台直径和两段高度。再从端视图核对中心孔与凸台。|Work outward from the bore to the boss and the main body. Use the side view to separate their heights.',
'09':'看细端从轴肩开始逐渐收细的轮廓。和顶针Ⅱ并排读图时，重点比较锥面起点和端部直径。|Trace the taper from the shoulder. Compare its start and end diameter with pin II.',
'10':'从圆柱形细杆读到后端台阶，把细杆伸出长度与总长分开。切换顶针Ⅰ可对照两种端部形状。|Read the slender stem separately from the rear step. Compare the exposed length and tip shape against pin I.',
'12':'先读矩形板的外轮廓和厚度，再对照两侧安装孔组与中间的连接孔。把孔距和距边尺寸分开检查。|Read the outline and thickness first. Separate hole spacing from edge offsets on the side and central groups.',
'13':'顺着 L 形长臂追到两端孔组。核对内角朝向后，分别从长边和短边定位两组孔。|Follow the L profile to its end holes. Check the inside corner, then locate each group from its own edge.',
'16':'对照上一件导向固定板，从转角看两条直臂的相对长度、端部孔位和安装朝向。|Compare both legs from the corner with the guide plate, then check end holes and orientation.',
'17':'先找底板上两条平行长槽，分开读槽宽、端部圆弧和中心距。周边孔位再从底板外边定位。|Identify the parallel slots, their width, rounded ends and pitch. Locate the outer holes from the plate edges.',
'18':'用侧视图确认高低两端的台阶，再从各自的安装面读两组长槽，观察调节方向是否相同。|Read the step in side view, then trace each pair of slots on its own mounting face.',
'19':'从端面观察内外圆与径向开口，再转到侧面看开口两边的紧固位置。|Read the concentric faces and radial split from the end. Rotate to check fastening across the split.',
'20':'这条长底板上有一排定位特征。沿长度方向检查首末位置、重复节距与两端余量。|Trace the row along the plate, comparing first and last positions, repeated pitch and end margins.',
'21':'轮廓从窄端过渡到较宽的安装区。先核对斜边的方向，再看两边安装孔如何定位。|Follow the taper into the wider mounting region. Check the slope, then the mounting hole positions.',
'23':'在顶针支撑板上按边分组读孔位，再切换 NC 顶板看开口方向，联系顶升时的传力位置。|Group pin support holes by edge. Compare the top plate openings and the load path during lifting.',
'27':'型材沿长度方向重复相同截面。先看端面槽的方向，再从长边检查定尺长度和端部加工。|Read the end profile and groove orientation first, then inspect cut length and end operations.',
'28':'从轴向剖面区分轮缘、带面与轮毂。再转到侧面，观察轮毂上的径向孔与中心孔。|Use the axial section to distinguish flanges, belt face and hub. Inspect the radial and center holes from the side.',
'45':'在总成与两件子件之间切换，看三角加强件贴在哪一侧，两条调整槽沿哪个方向延伸。|Switch between the assembly and its components to inspect the gusset side and adjustment slots.',
'45-B001':'底部平面有两条长槽，立边另有安装孔。把成形后的两个加工面分别与视图对应。|Match the two base slots and the upright mounting holes to their respective views.',
'45-B002':'单独观察三角形加强件，核对两条贴合边和斜边的朝向，再回到安装板看配合位置。|Check the two mating edges and diagonal of the gusset, then return to the bracket assembly.',
'46':'对照短版检测板，重点看加长底面与立边的槽向，以及侧面加强件的装配位置。|Compare the slot directions on the longer base and upright with the shorter bracket, then locate the gusset.',
'46-B001':'把立边上的竖向长槽和底面上的纵向长槽分开读。两个方向分别提供安装调节空间。|Separate upright slots from lengthwise base slots. They allow adjustment on two different axes.',
'46-B002':'侧面加强片与立边、底面相接。对照长板总成，检查两直边分别贴合的位置。|Locate the two straight edges of the reinforcing plate against the upright and the base.',
'49':'以中央凸台的轴线为起点，核对两侧安装孔的位置，再在侧视图中看凸台高度与底座厚度。|Use the boss axis as a reference for the mounting holes. Read boss height and base thickness from the side.',
'51':'从杆部、轴肩读到导入端，把定位段直径和端部过渡分开看。|Follow the shank through the shoulder to the lead-in. Separate the locating diameter from the tip transition.',
'52':'沿 NC 压板的长边逐个读出开口和连接孔。切换泡棉压垫板，再对照两块板的接触轮廓。|Trace the cutouts and holes along the pressure plate. Compare its contact outline with the foam pad.',
'53':'泡棉垫板与金属压板相贴。顺着外轮廓看三处伸出区域，再与压板的开口位置相对照。|Trace the three projecting areas of the foam pad and compare them with the metal plate cutouts.',
'57':'旋转支撑座两侧承担不同安装功能。对照正面与上方视图，读支撑面位置和两端孔组。|Use the front and top views to identify the support surface and the end hole groups.',
'59':'从法兰向轴端追踪每个台阶。切回主旋转轴，比较两根轴的伸出段和轴肩数量。|Trace each step from the flange. Compare the extension and shoulders against the drive shaft.',
'60':'从板的一端沿长边定位孔组。对照孔的阶梯轮廓，分清大径与小径各在哪一面。|Locate the holes from one end, then use the stepped profiles to identify the face of each larger bore.',
'62':'以横向长槽为主特征，核对两端圆弧位置和板边余量，再查看两个固定孔的相对位置。|Start with the wide slot, its rounded ends and edge margins. Locate the two mounting holes relative to it.'
};
const related=['09 10 23 11','12 13 16 17 18 20','19 28 51 57 58 59','21 27 56','29 33 62','45 45-B001 45-B002 46 46-B001 46-B002','04 48 05 60','49 52 53'].map(x=>x.split(' '));
for(const n in details)questions[n]=[catalog[n][0],details[n]];

let keys=Object.keys(catalog).sort(),featured=['11','33','29','48','58','56'];
const loadMesh=n=>new Promise((ok,bad)=>{if(window.parts?.[n])return ok();const s=document.createElement('script');s.src='assets/m'+n+'.js';s.onload=ok;s.onerror=bad;document.body.append(s)});
function fallback(use){$('model').hidden=use;$('still').hidden=!use;$('hint').textContent=tr(use?'模型预览|Model preview':'拖动旋转|Drag to rotate');$('plus').parentElement.hidden=use}
try{model=viewer($('model'));fold=viewer($('bend'));fold.set('33')}catch{}
function bend(){
 const a=Number($('angle').value);
 $('deg').value=a+'°';
 if(fold){fold.fold(a);if(!a)fold.flat();else if($('angle').dataset.previous==='0')fold.reset()}
 else{$('bend').hidden=true;$('bendstill').hidden=false;$('bendstill').src='assets/bend'+a+'.png'}
 $('angle').dataset.previous=a;
}
if(!fold){$('angle').step=15;$('angle').value=45}
$('angle').oninput=bend;
$('form').onclick=()=>{$('angle').value=90;fold?.reset();bend()};
$('unfold').onclick=()=>{$('angle').value=0;bend()};
bend();
$('reset').onclick=()=>model?.reset();$('plus').onclick=()=>model?.scale(1.18);$('minus').onclick=()=>model?.scale(1/1.18);
function tabLabel(n){return tr(catalog[n][0])}
async function display(n){
 const token=++stamp;current=n;
 const [title,mat,extra,counts,pending]=catalog[n];
 $('still').src='assets/part'+n+'.png';fallback(true);
 $('parts').replaceChildren();
 for(const s of featured)button('parts',tabLabel(s),()=>display(s)).setAttribute('aria-pressed',n===s);
 const all=button('parts',tr('全部 35 张|All 35'),()=>{$('library').open=true;$('library').scrollIntoView()});all.className='librarybutton';
 $('mat').textContent=mat;$('dwg-name').textContent='P00'+n+'　'+tr(title);
 $('sheet').src='assets/dwg'+n+'.png';$('sheet').alt=tr(title)+' DWG';
 $('zoomlinks').replaceChildren();
 const show=(file,label)=>button('zoomlinks',label+'',()=>light('assets/'+file,tr(title)+' / '+label));
 const launch=button('zoomlinks',tr('STEP → DWG　滑动对照|STEP → DWG　Compare'),()=>compare(n));
 launch.className='differ';launch.setAttribute('aria-haspopup','dialog');
 extra.forEach(([label,file],i)=>show(file,en?('Detail '+(i+1)):label));
 const q=questions[n]||[title,'对照装配中零件的方向，沿主视图、侧视图与轴测图检查形状和尺寸标注。滑动对照可查看同一零件的三维外形和二维加工图。|Compare orientations, geometry and dimensions across orthographic and isometric views. Compare the STEP model with its DWG machining drawing.'];
 $('issue').textContent=tr(q[0]);$('check').textContent=tr(q[1]);
 $('audit').textContent=tr('DWG 实体修订　修改 '+counts[0]+'　新增 '+counts[1]+'　移除 '+counts[2]+'|DWG entities　'+counts[0]+' modified · '+counts[1]+' added · '+counts[2]+' removed');
 $('pending').hidden=true;
 const family=related.find(g=>g.includes(n))||[];
 let group=$('related');
 if(!group){group=document.createElement('div');group.id='related';document.querySelector('.audit').before(group)}
 group.replaceChildren();
 const head=document.createElement('span');head.textContent=tr('关联零件|Related parts');group.appendChild(head);
 for(const alt of family.filter(k=>k!==n))button('related',tabLabel(alt),()=>display(alt));
 qa('#shelf button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.key===n));
 try{if(model){await loadMesh(n);if(token!==stamp)return;fallback(false);model.set(n)}}catch{fallback(true)}
}
function shelf(){
 $('samples').replaceChildren();
 for(const n of ['56','04','27','58','46','11','19','29']){
  const b=button('samples','',()=>{display(n);document.querySelector('.workbench').scrollIntoView()});
  b.innerHTML='<img src="assets/part'+n+'.png" alt="'+tabLabel(n)+'"><span>P00'+n+'</span>';b.title=tabLabel(n)
 }
 $('shelf').replaceChildren();let count=0;
 const query=$('find').value.trim().toLowerCase();
 for(const n of keys){
  const [title,mat]=catalog[n];if(!('p00'+n+' '+mat+' '+title).toLowerCase().includes(query))continue;
  count++;
  const b=button('shelf','',()=>{display(n);document.querySelector('.workbench').scrollIntoView({block:'start'})});b.dataset.key=n;
  b.innerHTML='<img loading="lazy" src="assets/part'+n+'.png" alt=""><span>P00'+n+'　'+mat+'</span><b>'+tr(title)+'</b>';
  b.setAttribute('aria-pressed',n===current)
 }
 $('count').textContent=count+' / 35';
}
$('find').oninput=shelf;

const panel=$('diff'),splitter=$('wipe'),cube=$('before'),plan=$('after'),half=40;
const splitButton=document.createElement('button'),status=document.createElement('div');
splitButton.type='button';splitButton.className='both-sides';
$('left').nextElementSibling.replaceWith(splitButton);
panel.classList.add('pair-view');panel.setAttribute('aria-labelledby','dtitle');
status.className='pair-status';status.role='status';status.hidden=true;
splitter.parentElement.append(status);
let pairToken=0,activePart=null;
function stepDwgLabels(n){
 const title='P00'+n+'　'+tabLabel(n);
 $('dtitle').textContent=title;
 $('left').textContent=tr('STEP 三维|STEP 3D');
 $('right').textContent=tr('DWG 加工图|DWG 2D');
 splitButton.textContent=tr('双图对照|Both views');
 $('left').title=tr('单独查看 STEP 模型|Show STEP only');
 $('right').title=tr('单独查看 DWG 图纸|Show DWG only');
 splitter.setAttribute('aria-label',tr('向右拖动放大 STEP，向左拖动放大 DWG|Drag right for STEP, left for DWG'));
 $('exitdiff').setAttribute('aria-label',tr('关闭|Close'));
 cube.alt=title+' · STEP 3D';plan.alt=title+' · DWG 2D';
}
function wipe(num){
 const v=Math.max(0,Math.min(100,Math.round(+num)));
 splitter.value=v;panel.style.setProperty('--cut',v+'%');
 splitter.setAttribute('aria-valuetext','STEP '+v+'%, DWG '+(100-v)+'%');
 $('left').setAttribute('aria-pressed',String(v===100));
 $('right').setAttribute('aria-pressed',String(v===0));
 splitButton.setAttribute('aria-pressed',String(v>0&&v<100));
}
function compare(n){
 if(!Object.prototype.hasOwnProperty.call(catalog,n))return;
 const ticket=++pairToken;activePart=n;
 stepDwgLabels(n);wipe(half);
 status.hidden=false;status.textContent=tr('正在载入模型与图纸…|Loading model and drawing…');
 cube.hidden=plan.hidden=true;
 panel.classList.add('pair-busy');
 if(!panel.open)panel.showModal();
 const obtain=(image,url)=>new Promise(resolve=>{
  const check=new Image();
  check.onload=()=>resolve(check.naturalWidth>0?url:null);
  check.onerror=()=>resolve(null);check.src=url;
 });
 Promise.all([obtain(cube,'assets/part'+n+'.png'),obtain(plan,'assets/dwg'+n+'.png')]).then(([step,dwg])=>{
  if(ticket!==pairToken||!panel.open)return;
  panel.classList.remove('pair-busy');
  if(step)cube.src=step;else cube.removeAttribute('src');
  if(dwg)plan.src=dwg;else plan.removeAttribute('src');
  cube.hidden=!step;plan.hidden=!dwg;
  $('left').disabled=!step;$('right').disabled=!dwg;
  splitter.disabled=splitButton.disabled=!(step&&dwg);
  if(step&&dwg){status.hidden=true;status.textContent='';return}
  wipe(step?100:0);
  status.textContent=step?tr('DWG 暂未载入|DWG unavailable'):dwg?tr('STEP 暂未载入|STEP unavailable'):tr('图片暂未载入|Images unavailable');
  const retry=document.createElement('button');retry.type='button';retry.textContent=tr('重试|Retry');retry.onclick=()=>compare(n);status.append(retry);
 });
}
$('left').onclick=()=>wipe(100);$('right').onclick=()=>wipe(0);
splitButton.onclick=()=>wipe(half);
splitter.oninput=e=>wipe(e.target.value);
const fromPoint=e=>{
 const box=splitter.getBoundingClientRect();
 if(box.width)wipe((e.clientX-box.left)*100/box.width);
};
splitter.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||splitter.disabled)return;
 e.preventDefault();splitter.focus({preventScroll:true});splitter.setPointerCapture(e.pointerId);fromPoint(e)
};
splitter.onpointermove=e=>{if(splitter.hasPointerCapture(e.pointerId))fromPoint(e)};
splitter.onpointerup=e=>{if(splitter.hasPointerCapture(e.pointerId)){fromPoint(e);splitter.releasePointerCapture(e.pointerId)}};
splitter.ondblclick=()=>wipe(half);
$('exitdiff').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
panel.addEventListener('close',()=>{if(!panel.open){++pairToken;activePart=null}});
document.addEventListener('click',e=>{
 const trigger=e.target.closest('button[data-step-dwg]');
 if(trigger){e.preventDefault();compare(trigger.dataset.stepDwg)}
});

return ()=>{shelf();display(current)}
}
const refreshCAD=$('parts')?setupCAD():()=>{};
let factor=1;
function resizeImg(k){
 factor=Math.min(6,Math.max(1,k));const pan=$('pan'),img=$('big');
 const ax=(pan.scrollLeft+pan.clientWidth/2)/pan.scrollWidth,ay=(pan.scrollTop+pan.clientHeight/2)/pan.scrollHeight;
 img.style.width=img.style.height=(factor*100)+'%';
 pan.scrollTo(ax*pan.scrollWidth-pan.clientWidth/2,ay*pan.scrollHeight-pan.clientHeight/2)
}
function light(src,title){
 $('vtitle').textContent=title;$('big').src=src;$('big').alt=title;$('viewer').showModal();resizeImg(1)
}
$('close').onclick=()=>$('viewer').close();
$('more').onclick=()=>resizeImg(factor*1.55);$('less').onclick=()=>resizeImg(factor/1.55);
$('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close()};
$('big').ondblclick=()=>resizeImg(factor===1?2.5:1);
if($('enlarge')) $('enlarge').onclick=$('open-sheet').onclick=()=>light($('sheet').src,$('sheet').alt);
qa('.photo').forEach(b=>b.onclick=()=>light(b.firstElementChild.src,b.closest('figure')?.querySelector('figcaption')?.innerText||b.firstElementChild.alt));

const updates=[];
function switchPanel(id,render){
 const els=qa('#'+id+' button');
 let index=0;
 function apply(){
  els.forEach((b,i)=>b.setAttribute('aria-pressed',index===i));
  render(index)
 }
 els.forEach((b,i)=>b.onclick=()=>{index=i;apply()});updates.push(apply)
}
qa('.reel').forEach(r=>{
 const vid=r.querySelector('video'),shots=[...r.querySelectorAll('[data-at]')];
 let target=null;
 function jump(){
  if(target===null||!vid.readyState)return;
  const pos=target;
  if(pos>0&&(!vid.seekable.length||vid.seekable.end(vid.seekable.length-1)<pos))return;
  target=null;vid.currentTime=pos;
 }
 for(const evt of ['loadedmetadata','canplay','progress','loadeddata'])vid.addEventListener(evt,jump);
 const original=vid.src;
 let download;
 for(const btn of shots)btn.onclick=async()=>{
  target=+btn.dataset.at;
  if(target>0&&(!vid.seekable.length||vid.seekable.end(vid.seekable.length-1)<target)&&vid.src===original){
   vid.pause();
   r.classList.add('loading');
   try{
    if(!download)download=fetch(original).then(res=>{if(!res.ok)throw new Error();return res.blob()}).then(blob=>URL.createObjectURL(blob));
    const url=await download;
    if(vid.src!==url)vid.src=url;
   }catch{download=null}finally{r.classList.remove('loading')}
  }
  vid.play().then(jump).catch(()=>{});jump()
 };
 const currentShot=()=>shots.forEach((b,i)=>b.setAttribute('aria-pressed',vid.currentTime>=+b.dataset.at&&(!shots[i+1]||vid.currentTime<+shots[i+1].dataset.at)));
 vid.addEventListener('timeupdate',currentShot);currentShot();
});
if($('layout')){
 switchPanel('layout',i=>{
  $('results').innerHTML=['HC+','HC','GS','E2E'].map((label,j)=>{
   const count=[[300,300,297,261],[300,0,1,182],[156,76,44,169],[123,147,298,17]][j][i];
   const pct=+(count/3).toFixed(1);
   return '<div><b>'+label+'</b><span><i style="width:'+pct+'%"></i></span><strong>'+pct+'%</strong><small>'+count+' / 300</small></div>'
  }).join('')+'<p>'+tr('HC+ · 成功样本平均步数　|HC+ · Mean steps on success　')+[25.1,40.2,35.9,49.9][i]+'</p>'
 });
 const conNames=['关节调节|Joint control','示教打点|Teaching','轨迹编排|Trajectory planning','已保存轨迹|Saved trajectories','底盘与连接|Base and connection','手柄绑定|Controller bindings'];
 const help=[
 '分别查看 J1 到 J6 的目标角度与反馈值，在示教前确认当前姿态。|Check target and measured values for J1 through J6 before teaching.',
 '将当前位姿记为一个点，对照夹爪中心坐标和夹爪开度。|Record a pose and review the gripper center and opening.',
 '按任务顺序组合记录点，逐段设置运动方式并预览路径。|Order the poses, select a motion type per segment and preview the path.',
 '从列表选取已保存的轨迹，检查点位顺序后复用。|Select a trajectory from the library and review its positions before reuse.',
 '切换驾驶模式，沿 /joy、/cmd_vel 和 /odom 核对手柄输入、底盘指令与里程计反馈。|Inspect the driving mode and trace controller input, motion commands and odometry along /joy, /cmd_vel and /odom.',
 '检查按键分配，确认手柄输入如何分别控制底盘、机械臂和夹爪。|Inspect the mapping of controller inputs to the base, arm and gripper.'
 ];
 switchPanel('console',i=>{
  const panel=document.querySelector('.panelimg'),img=panel.querySelector('img');
  img.src='assets/lab'+(i+15)+'.png';img.alt=tr(conNames[i]);
  panel.querySelector('figcaption').textContent='0'+(i+1)+'　'+img.alt;
  $('screeninfo').textContent=tr(help[i])
 });
 const canvas=$('points'),ctx=canvas.getContext('2d');
 let layer=-1,point,pts,scale,minV,maxV,offsetX,offsetY;
 function px(x){return offsetX+scale*x}
 function py(y){return offsetY-scale*y}
 function plot(){
  ctx.clearRect(0,0,1024,880);
  ctx.font='24px Consolas,monospace';ctx.fillStyle='#59666e';ctx.strokeStyle='#d5dedd';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.textAlign='center';
  for(let x=-600;x<=600;x+=200){
   ctx.moveTo(px(x),py(minV));ctx.lineTo(px(x),py(maxV));ctx.fillText(x,px(x),py(minV)+35)
  }
  ctx.textAlign='right';
  for(let y=Math.ceil(minV/200)*200;y<=maxV;y+=200){
   ctx.moveTo(px(-680),py(y));ctx.lineTo(px(680),py(y));ctx.fillText(y,px(-680)-12,py(y)+8)
  }
  ctx.stroke();ctx.textAlign='left';ctx.fillText(layer?'Z / mm':'Y / mm',px(-680),py(maxV)-18);ctx.fillText(layer?'Y':'X',px(680)+6,py(minV)+9);
  ctx.fillStyle='#28697e';
  for(const [x,y] of pts)ctx.fillRect(px(x)-2.2,py(y)-2.2,4.4,4.4);
  const [u,v,...angles]=point,ax=px(u),ay=py(v);
  ctx.strokeStyle='#ff631e';ctx.lineWidth=5;ctx.beginPath();ctx.arc(ax,ay,15,0,2*Math.PI);ctx.stroke();
  ctx.beginPath();ctx.moveTo(ax-24,ay);ctx.lineTo(ax+24,ay);ctx.moveTo(ax,ay-24);ctx.lineTo(ax,ay+24);ctx.stroke();
  $('xyz').textContent=(layer?'Y '+u+'　Z '+v:'X '+u+'　Y '+v)+' mm';
  $('angles').innerHTML=angles.map((n,j)=>'<div>J'+(j+1)+' <b>'+(n/10).toFixed(1)+'°</b></div>').join('')
 }
 function nearest(u,v,filter=()=>true){
  let dist=Infinity;
  for(const p of pts){const r=(p[0]-u)**2+(p[1]-v)**2;if(r<dist&&filter(p)){point=p;dist=r}}
  plot()
 }
 switchPanel('plane',i=>{
  if(i===layer)return;
  layer=i;pts=planes[i];minV=i?0:-680;maxV=i?1000:680;scale=i?.646:.558;offsetX=532;offsetY=435+(maxV+minV)*scale/2;
  nearest(i?120:395,i?405:140)
 });
 canvas.onclick=e=>{const box=canvas.getBoundingClientRect();nearest(((e.clientX-box.left)*1024/box.width-offsetX)/scale,(offsetY-(e.clientY-box.top)*880/box.height)/scale)};
 canvas.onkeydown=e=>{
  const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!d)return;
  e.preventDefault();const [x,y]=point;nearest(x+10*d[0],y+10*d[1],p=>(p[0]-x)*d[0]+(p[1]-y)*d[1]>0)
 }
}
function translate(){
 document.documentElement.lang=en?'en':'zh-CN';$('lang').textContent=en?'中文':'EN';
 for(const [node,original] of nodes)node.data=tr(original);
 if($('find'))$('find').placeholder=tr('按件号、名称或材料筛选|Find a part, number or material');
 if(document.body.classList.contains('homepage'))document.querySelector('h1').firstChild.data=en?'Zi’an Wang':'王子安';

 refreshCAD();if($('brushButtons'))marine();
 updates.forEach(fn=>fn());highlight()
}
try{en=localStorage.getItem('language')==='en'}catch{}
$('lang').onclick=()=>{en=!en;try{localStorage.setItem('language',en?'en':'zh')}catch{}translate()};
translate();


const filters=qa('.arcnav button');
filters.forEach((b,i)=>b.onclick=()=>{
 filters.forEach((a,n)=>a.setAttribute('aria-pressed',n===i));
 qa('.archive .group').forEach((g,n)=>g.hidden=!!i&&n+1!==i);
});
