/* Cielo: sol y luna en las columnas 1–5 y color de la página según la altura del sol.
   Necesita js/vendor/suncalc.js (SunCalc 1.9.0, BSD-2), cargado antes.
   Sin JavaScript, el CSS deja los colores de noche y los astros bajo el horizonte. */
(() => {
  // Ubicación que se muestra (la tuya, no la del visitante)
  const LOCATION = { name: 'Vitoria-Gasteiz', lat: 42.85, lng: -2.67, timeZone: 'Europe/Madrid' };

  const DEG = 180 / Math.PI;

  // Altura máxima que puede alcanzar un astro en esta ubicación: el borde superior del área.
  // altura máx. = 90° − |latitud − declinación|. La luna llega más arriba que el sol: su
  // declinación alcanza ±28,6° (lunasticio mayor, cada 18,6 años); la del sol, ±23,44°.
  // En Vitoria-Gasteiz (42,85° N): 90 − (42,85 − 28,6) ≈ 75,8°. Entre los trópicos sería 90°.
  const MOON_MAX_DECLINATION = 28.6;
  const MAX_ALT = Math.min(90, 90 - (Math.abs(LOCATION.lat) - MOON_MAX_DECLINATION));
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  if (!$('sun') || typeof SunCalc === 'undefined') return;

  // ---------- Textos por idioma de la página ----------
  const TEXTS = {
    es: {
      locale: 'es-ES', sun: 'sol', moon: 'luna',
      phases: ['luna nueva', 'creciente', 'cuarto creciente', 'gibosa creciente',
        'luna llena', 'gibosa menguante', 'cuarto menguante', 'menguante'],
    },
    en: {
      locale: 'en-GB', sun: 'sun', moon: 'moon',
      phases: ['new moon', 'waxing crescent', 'first quarter', 'waxing gibbous',
        'full moon', 'waning gibbous', 'last quarter', 'waning crescent'],
    },
    pt: {
      locale: 'pt-PT', sun: 'sol', moon: 'lua',
      phases: ['lua nova', 'crescente', 'quarto crescente', 'gibosa crescente',
        'lua cheia', 'gibosa minguante', 'quarto minguante', 'minguante'],
    },
  };
  const T = TEXTS[root.lang] || TEXTS.es;
  // Etiquetas de la misma anchura, para que las columnas del panel cuadren
  const labelWidth = Math.max(T.sun.length, T.moon.length);

  // ---------- Color de la página según la altura del sol ----------
  // [altura del sol en grados, color de fondo]
  const SKY = [
    [-90, '#000118'],
    [-18, '#000118'],   // noche
    [-12, '#0b1240'],   // crepúsculo astronómico
    [ -6, '#2a2a6e'],   // crepúsculo náutico
    [ -3, '#5b3f78'],   // crepúsculo civil
    [  0, '#c9786e'],   // puesta / salida
    [  3, '#efae84'],   // hora dorada
    [  6, '#f8d9b8'],
    [ 12, '#fff6ea'],
    [ 25, '#ffffff'],   // día
    [ 90, '#ffffff'],
  ];
  // Color del sol: amarillo arriba; naranja y rojizo cerca del horizonte y en el crepúsculo
  const SUN = [
    [-90, '#c4453a'],
    [ -6, '#c4453a'],   // rojizo (ya casi no se ve)
    [ -2, '#e2613a'],
    [  0, '#f07c38'],   // naranja en el horizonte
    [  3, '#f6a03e'],
    [  7, '#f8c244'],
    [ 12, '#f8d447'],   // amarillo
    [ 90, '#f8d447'],
  ];
  const INK_DARK = '#000118';
  const INK_LIGHT = '#ffffff';

  const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rgb2hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

  function skyColor(alt, stops = SKY) {
    let i = stops.findIndex(([a]) => a >= alt);
    if (i <= 0) i = 1;
    const [a0, c0] = stops[i - 1];
    const [a1, c1] = stops[i];
    const k = Math.min(1, Math.max(0, (alt - a0) / (a1 - a0)));
    return mix(hex2rgb(c0), hex2rgb(c1), k);
  }
  // Contraste WCAG: se elige el color de texto (claro u oscuro) que más contraste dé
  const luminance = (rgb) => {
    const [r, g, b] = rgb.map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };

  function paint(sunAlt) {
    const bg = skyColor(sunAlt);
    const dark = hex2rgb(INK_DARK);
    const light = hex2rgb(INK_LIGHT);
    const ink = contrast(bg, light) >= contrast(bg, dark) ? light : dark;
    root.style.setProperty('--bg', rgb2hex(bg));
    root.style.setProperty('--ink', rgb2hex(ink));
    root.style.setProperty('--muted', rgb2hex(mix(ink, bg, 0.4)));
    root.style.setProperty('--sun', rgb2hex(skyColor(sunAlt, SUN)));
    // De día la luna solo se intuye: un toque de gris azulado sobre el color del fondo
    const moonLit = ink === light ? hex2rgb('#f4f0e2') : mix(bg, hex2rgb('#8f9bb8'), 0.14);
    root.style.setProperty('--moon-lit', rgb2hex(moonLit));
  }

  // ---------- Hora en la zona de la ubicación ----------
  const fmtTime = new Intl.DateTimeFormat(T.locale, {
    timeZone: LOCATION.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const t = (d) => (d && !isNaN(d) ? fmtTime.format(d) : '--:--');

  function tzParts(date) {
    const o = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: LOCATION.timeZone, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(date).forEach(({ type, value }) => { o[type] = +value; });
    return o;
  }
  // Instante de las 00:00 del día (y, m, d) en la zona de la ubicación
  function startOfDay(y, m, d) {
    const guess = Date.UTC(y, m - 1, d);
    const offset = (date) => {
      const p = tzParts(date);
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(date / 1000) * 1000;
    };
    const o1 = offset(new Date(guess));
    return new Date(guess - offset(new Date(guess - o1)));
  }

  // Próxima salida y próxima puesta de la luna desde `from` (muestreo cada 10 min).
  // Algunos días la luna no sale o no se pone (cada día lo hace unos 50 min más
  // tarde), así que no se buscan dentro del día sino hacia delante: en 48 h
  // siempre hay una de cada.
  function moonRiseSet(from) {
    const h0 = 0.133 / DEG;
    const step = 10 * 60 * 1000;
    let rise = null;
    let set = null;
    let prevT = from.getTime();
    let prevA = SunCalc.getMoonPosition(from, LOCATION.lat, LOCATION.lng).altitude - h0;
    for (let i = 1; i <= 288 && !(rise && set); i++) {
      const tt = from.getTime() + i * step;
      const a = SunCalc.getMoonPosition(new Date(tt), LOCATION.lat, LOCATION.lng).altitude - h0;
      if (prevA < 0 && a >= 0 && !rise) rise = new Date(prevT + step * (-prevA / (a - prevA)));
      if (prevA >= 0 && a < 0 && !set) set = new Date(prevT + step * (prevA / (prevA - a)));
      prevT = tt;
      prevA = a;
    }
    return { rise, set };
  }

  // Silueta iluminada de la luna (lado iluminado a la derecha; luego se gira)
  function moonPath(fraction, r = 50) {
    const k = r * Math.abs(1 - 2 * fraction);
    const sweep = fraction < 0.5 ? 0 : 1;
    return `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${k} ${r} 0 0 ${sweep} 0 ${-r} Z`;
  }

  // ---------- Render ----------
  // Hora simulada: ?t=2026-06-21T21:45 (hora local de la ubicación); avanza desde ahí
  let offsetMs = 0;
  const qt = new URLSearchParams(location.search).get('t');
  if (qt) {
    const [d, hm = '12:00'] = qt.split('T');
    const [y, mo, dd] = d.split('-').map(Number);
    const [h, mi] = hm.split(':').map(Number);
    offsetMs = startOfDay(y, mo, dd).getTime() + (h * 60 + mi) * 60000 - Date.now();
  }
  const now = () => new Date(Date.now() + offsetMs);

  function setBody(el, altRad) {
    const alt = altRad * DEG;
    // 0 = horizonte, 1 = máximo. Por debajo del horizonte se queda en −0,5, ya oculto del
    // todo por el borde del área: así nunca se esconde de golpe y la transición siempre
    // arranca desde ahí, suave, al salir o al ponerse.
    const pos = Math.max(alt / MAX_ALT, -0.5);
    el.style.setProperty('--alt', pos.toFixed(4));
    return pos;
  }

  // ¿Se tocan el sol y la luna? Están en la misma vertical, así que basta con comparar
  // la distancia entre sus centros con el diámetro (misma fórmula que el `bottom` del CSS).
  function touching(sunPos, moonPos) {
    const stage = document.querySelector('.sky__stage');
    const size = $('sun').offsetWidth;
    const travel = stage.clientHeight - size / 2;
    return Math.abs(sunPos - moonPos) * travel < size;
  }

  function render() {
    const date = now();
    const { lat, lng } = LOCATION;
    const sun = SunCalc.getPosition(date, lat, lng);
    const moon = SunCalc.getMoonPosition(date, lat, lng);
    const illum = SunCalc.getMoonIllumination(date);
    const sunAlt = sun.altitude * DEG;

    paint(sunAlt);

    // Los dos en la misma vertical, en el centro del área (el sol se dibuja por encima)
    const sunPos = setBody($('sun'), sun.altitude);
    const moonPos = setBody($('moon'), moon.altitude);
    // Cuando la luna toca el sol, desaparece; al separarse, vuelve
    $('moon').classList.toggle('is-behind-sun', touching(sunPos, moonPos));
    $('moonLit').setAttribute('d', moonPath(illum.fraction));
    const chi = illum.angle - moon.parallacticAngle; // inclinación del lado iluminado
    $('moonDisc').setAttribute('transform', `rotate(${(-chi * DEG - 90).toFixed(1)})`);

    // Textos
    $('skyTime').textContent = t(date);
    $('skyPlace').textContent = LOCATION.name;

    const p = tzParts(date);
    const start = startOfDay(p.year, p.month, p.day);
    const times = SunCalc.getTimes(new Date(start.getTime() + 12 * 3600e3), lat, lng);
    const mt = moonRiseSet(date);
    const num = (v) => v.toLocaleString(T.locale, { maximumFractionDigits: 0 }).replace('-', '−');
    const label = (s) => s.padEnd(labelWidth);
    $('skySun').textContent = `${label(T.sun)} ↑ ${t(times.sunrise)}  ↓ ${t(times.sunset)}  ${num(sunAlt)}°`;
    $('skyMoon').textContent = `${label(T.moon)} ↑ ${t(mt.rise)}  ↓ ${t(mt.set)}  ${num(moon.altitude * DEG)}°`;
    $('skyPhase').textContent = `${T.phases[Math.round(illum.phase * 8) % 8]} · ${Math.round(illum.fraction * 100)} %`;
  }

  // Detalles: [+] / [−]
  $('skyToggle').addEventListener('click', () => {
    const open = $('skyDetails').hidden;
    $('skyDetails').hidden = !open;
    $('skyToggle').textContent = open ? '[−]' : '[+]';
    $('skyToggle').setAttribute('aria-expanded', String(open));
  });

  // Sin JavaScript el panel no se muestra (no tendría nada que decir)
  document.querySelector('.sky__info').hidden = false;

  render();
  setInterval(render, 30 * 1000);
  window.addEventListener('resize', render);
})();
