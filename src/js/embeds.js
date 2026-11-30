/* Embeds de alto variable (gists de GitHub): cada uno recibe un relleno
   inferior que completa su alto hasta un múltiplo de la baseline de 16 px,
   para que lo que va después siga en la rejilla. Es relleno y no margen, que
   se fundiría con el margen del bloque siguiente. Sin JavaScript no hay gists,
   así que no hace falta nada más. */
(() => {
  const bl = parseFloat(getComputedStyle(document.documentElement).fontSize); // 1rem = --bl
  const fit = (el) => {
    const pad = parseFloat(el.style.paddingBottom) || 0;
    const h = el.getBoundingClientRect().height - pad;
    el.style.paddingBottom = `${(Math.ceil(h / bl - 0.01) * bl - h).toFixed(2)}px`;
  };
  // Se observa el content-box: el relleno que pone `fit` no vuelve a dispararlo
  const observer = new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)));
  for (const el of document.querySelectorAll('.content .gist')) {
    fit(el);
    observer.observe(el);
  }
})();
