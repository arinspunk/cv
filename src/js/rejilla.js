/* Rejilla de comprobación: con #grid en la URL se superponen la baseline de
   16 px y las 12 columnas (estilos en scss/_grid-overlay.scss). */
(() => {
  const apply = () => document.body.classList.toggle('show-grid', location.hash === '#grid');
  apply();
  window.addEventListener('hashchange', apply);
})();
