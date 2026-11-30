/* Pie: mientras se ve en pantalla, se oculta la hora/ubicación del cielo
   (para que no se monte sobre el pie). Vuelve al dejar de verse. */
(() => {
  const footer = document.querySelector('.site-footer');
  if (!footer || !('IntersectionObserver' in window)) return;

  new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('is-footer-visible', entry.isIntersecting);
  }).observe(footer);
})();
