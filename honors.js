(()=>{
 const entries=Array.from(document.querySelectorAll('.prizelist button'));
 function choose(i){
  entries.forEach((b,j)=>{
   b.setAttribute('aria-pressed',i===j);
   document.getElementById(b.getAttribute('aria-controls')).hidden=i!==j;
  });
 }
 entries.forEach((button,i)=>button.onclick=()=>{
  choose(i);
  if(matchMedia('(max-width:790px)').matches)document.getElementById(button.getAttribute('aria-controls')).scrollIntoView({block:'nearest'})
 });
 function syncCert(){
  const i=entries.findIndex(b=>'#'+b.getAttribute('aria-controls')===location.hash);
  if(i>=0){choose(i);document.getElementById(location.hash.slice(1)).scrollIntoView({block:'center'})}
 }
 syncCert();window.addEventListener('hashchange',syncCert)
})();
