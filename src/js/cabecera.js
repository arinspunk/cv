/* Cabecera: sólida por defecto (también sin JavaScript). Arriba del todo se
   vuelve transparente; al bajar se esconde y al subir reaparece sólida. */
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const THRESHOLD = 4; // px de margen para no reaccionar a movimientos mínimos
  let lastY = window.scrollY;
  let ticking = false;

  function update() {
    const y = window.scrollY;
    const delta = y - lastY;

    if (y <= 0) {
      // Arriba del todo: visible y transparente
      header.classList.remove('is-hidden');
      header.classList.add('is-top');
    } else if (delta > THRESHOLD && y > header.offsetHeight) {
      // Bajando: se esconde (y no se esconde mientras aún cabe arriba)
      header.classList.add('is-hidden');
    } else if (delta < -THRESHOLD) {
      // Subiendo: aparece con fondo sólido
      header.classList.remove('is-hidden', 'is-top');
    }

    if (Math.abs(delta) > THRESHOLD || y <= 0) lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  // Si se llega a un enlace de la cabecera con el teclado, se muestra
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

  update();
})();
