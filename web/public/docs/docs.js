document.querySelectorAll('.copy').forEach(button => {
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    const code = button.parentElement.querySelector('code').textContent;
    const status = document.querySelector('#copy-status');
    try {
      await navigator.clipboard.writeText(code);
      status.textContent = 'copied';
      button.textContent = 'copied';
    } catch {
      const pre = button.parentElement.querySelector('pre');
      const range = document.createRange();
      range.selectNodeContents(pre);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      pre.focus();
      status.textContent = 'code selected. copy it with your keyboard.';
      button.textContent = 'selected';
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.textContent = 'copy';
      status.textContent = '';
    }, 1400);
  });
});
