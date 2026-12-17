(() => {
  const root = document.getElementById('hole-logic');
  if (!root) return;
  const choices = Array.from(root.querySelectorAll('[data-hole]'));
  const show = active => {
    choices.forEach(button=>{
      const selected=button===active;
      button.setAttribute('aria-pressed',String(selected));
      document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
    });
  };
  choices.forEach((button,i)=>{
    button.addEventListener('click',()=>show(button));
    button.addEventListener('keydown',event=>{
      const delta = {ArrowRight:1,ArrowLeft:-1}[event.key];
      if (!delta) return;
      event.preventDefault();
      const active=choices[(i+delta+choices.length)%choices.length];
      show(active);
      active.focus();
    });
  });
})();
