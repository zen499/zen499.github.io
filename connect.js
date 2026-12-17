(() => {
  const scope = document.getElementById('mcp');
  if (scope) {
    const [solid, drawing] = scope.querySelectorAll('.mcp6 img');
    scope.querySelectorAll('[data-api]').forEach(button => {
      button.addEventListener('click', () => {
        const key = button.dataset.api;
        scope.querySelectorAll('[data-api]').forEach(el => el.setAttribute('aria-pressed',String(button===el)));
        scope.querySelectorAll('[data-api-info]').forEach(el => { el.hidden = el.dataset.apiInfo !== key; });
        solid.src = 'assets/plate-' + key + '.png';
        drawing.src = 'assets/mcp-' + key + '.svg';
      });
    });
  }
  const status = document.querySelector('#contact output');
  let delay;
  document.querySelectorAll('#contact [data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
      const s = button.dataset.copy;
      let copied = false;
      try {
        await navigator.clipboard.writeText(s);
        copied = true;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(button.querySelector('b'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch { /* keep selected */ }
        if (copied) selection.removeAllRanges();
      }
      const en = document.documentElement.lang==='en';
      const label = button.querySelector('span').textContent;
      clearTimeout(delay);
      status.textContent = copied ? (en ? label + ' copied' : label + '已复制') :
          (en ? 'Select and copy the highlighted text.' : '请手动复制选中的内容');
      delay=setTimeout(() => { status.textContent = ''; }, 3600);
    });
  });
})();
