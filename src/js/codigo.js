/* Bloques de código: botón de copiar y alto de la barra de scroll.
   El build publica el botón con `hidden` (sin JavaScript no haría nada) y con
   su texto y el de confirmación (`data-copied`) en el idioma de la página. */
(() => {
  for (const box of document.querySelectorAll('.code')) {
    const button = box.querySelector('.code__copy');
    const code = box.querySelector('pre code');
    if (!button || !code || !navigator.clipboard) continue;

    const label = button.textContent;
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = button.dataset.copied;
        clearTimeout(timer);
        timer = setTimeout(() => { button.textContent = label; }, 2000);
      } catch (error) {
        console.error('No se pudo copiar:', error);
      }
    });
  }

  // Alto real de la barra de scroll de cada bloque (0 si no hay scroll o si el
  // sistema la superpone). El CSS lo descuenta para no salirse de la baseline.
  const measure = (pre) => pre.style.setProperty('--sb', `${pre.offsetHeight - pre.clientHeight}px`);
  const observer = new ResizeObserver((entries) => entries.forEach((e) => measure(e.target)));
  for (const pre of document.querySelectorAll('.code pre')) {
    measure(pre);
    observer.observe(pre, { box: 'border-box' });
  }
})();
