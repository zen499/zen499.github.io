let brushIndex=0,travelIndex=0;
function marine(){
 const brushLabels=['轴测|Isometric','正视|Face','侧视|Side','直驱分解|Drive'];
 const travel=['滚轮领先 3 mm|Rollers lead by 3 mm','滚轮与刷毛齐平|Rollers flush with brush','刷毛突出 3 mm|Brush leads by 3 mm','浮动组件分解视图|Exploded roller assembly'];
 function pick(parent,labels,index,choose){
  $(parent).replaceChildren();
  labels.forEach((txt,i)=>button(parent,tr(txt),()=>{choose(i);pick(parent,labels,i,choose)}).setAttribute('aria-pressed',i===index));choose(index)
 }
 pick('brushButtons',brushLabels,brushIndex,i=>{
  brushIndex=i;$('brushImg').src='assets/rov'+[1,0,2,29][i]+'.png';$('brushImg').alt=tr(brushLabels[i])
 });
 pick('travelButtons',['0 mm','3 mm','6 mm','分解|Explode'],travelIndex,i=>{
  travelIndex=i;$('travelText').textContent=tr(travel[i]);
  $('angleView').src='assets/rov'+(30+2*i)+'.png';$('planView').src=i===3?'assets/fig1-5.png':'assets/rov'+(31+2*i)+'.png';
  $('angleView').alt=tr(travel[i]);$('planView').alt=tr(i===3?'组件分解图|Exploded view':'滚轮与托架|Roller and carrier')
 });
 const list=['线束|Tether','水下相机|Camera','驱动电机|Motor','结构正面|Front','侧视|Side','桨叶|Blades','推进器|Thruster','背视|Rear','作业侧|Working face','侧向装配|Side assembly','俯视|Top','回退终点|End position'];
 const partsList=[4,8,11,16,18,20,21,23,24,26,27,28];
 const details=['整机立体|Assembly','作业侧|Front','侧视|Side','浮动滚刷|Roller','组件分解|Exploded','伸出极限|Extended','回退极限|Retracted','直驱组件|Direct drive','联轴器|Coupling','推进器|Thruster','岸基连接|Controls','位移检测|Sensor'];
 for(const [k,count] of [['components',12],['v1',7],['v2',12]]){
  $(k).replaceChildren();
  for(let i=0;i<count;i++){
   const file='assets/'+(k==='components'?'rov'+partsList[i]:'fig'+(k==='v1'?0:1)+'-'+(i+1))+'.png';
   const txt=k==='components'?tr(list[i]):tr('图 |Fig. ')+(i+1)+(k==='v2'?'　'+tr(details[i]):'');
   const b=button(k,'',()=>light(file,txt));b.innerHTML='<img loading="lazy" src="'+file+'" alt=""><span>'+txt+' ⤢</span>';
  }
 }
}
