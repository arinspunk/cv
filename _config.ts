import lume from "lume/mod.ts";
import multilanguage from "lume/plugins/multilanguage.ts";
import sass from "lume/plugins/sass.ts";
import esbuild from "lume/plugins/esbuild.ts";
import sitemap from "lume/plugins/sitemap.ts";
import feed from "lume/plugins/feed.ts";
import sourceMaps from "lume/plugins/source_maps.ts";
import { extract, test } from "lume/deps/front_matter.ts";
import { Page } from "lume/core/file.ts";

const LANGUAGES = ["es", "en", "pt"];

// Versión del web component atproto-comments (D16). El import de
// src/vendor/atproto-comments.ts debe usar la misma; el build lo comprueba
const ATPROTO_COMMENTS_VERSION = "2.0.0";

const site = lume({
  src: "./src",
  location: new URL("https://xulioze.com"),
  prettyUrls: false,
});

// Páginas .html con front matter: el cuerpo se publica tal cual, sin motor de
// plantillas, para que los `{{ }}` del contenido no se interpreten (D3)
site.loadPages([".html"]);

// Validación del front matter (D15). Se registra antes de `multilanguage`, que
// rellena `lang` con el idioma por defecto. `url` y `date` se leen del propio
// fichero porque Lume los rellena si faltan; `id` puede venir de un `_data.yml`
site.preprocess([".html"], (pages) => {
  const errors: string[] = [];
  for (const page of pages) {
    const isPost = page.data.type === "post";
    if (!isPost && !/^\/(cv|blog-index)\//.test(page.src.path)) continue;

    const source = Deno.readTextFileSync(site.src(page.sourcePath));
    const attrs = test(source) ? extract<Record<string, unknown>>(source).attrs ?? {} : {};
    const required = isPost ? ["lang", "url", "title", "date"] : ["lang", "url"];
    const missing = required.filter((key) => attrs[key] === undefined || attrs[key] === "");
    if (page.data.id === undefined) missing.unshift("id");

    if (missing.length) errors.push(`${page.sourcePath}: falta ${missing.join(", ")}`);
    if (attrs.lang !== undefined && !LANGUAGES.includes(attrs.lang as string)) {
      errors.push(`${page.sourcePath}: lang "${attrs.lang}" no es ${LANGUAGES.join(", ")}`);
    }
  }
  if (errors.length) throw new Error(`Front matter inválido:\n  ${errors.join("\n  ")}`);
});

site.use(multilanguage({
  languages: LANGUAGES,
  defaultLanguage: "es",
}));

// sitemap.xml con todas las páginas, en los tres idiomas (D10)
site.use(sitemap());

// Un feed RSS por idioma, enlazado desde el índice del blog de ese idioma (D10)
const feeds = [
  { lang: "es", output: "/blog/feed.xml", title: "Blog - Xúlio Zé", description: "Un cuaderno donde hablo de mis proyectos y lo que aprendo." },
  { lang: "en", output: "/en/blog/feed.xml", title: "Blog - Xúlio Zé", description: "A notebook where I talk about my projects and what I learn." },
  { lang: "pt", output: "/pt/blogue/feed.xml", title: "Blogue - Xúlio Zé", description: "Um caderno onde falo dos meus projetos e o que com eles aprendo." },
];
for (const { lang, output, title, description } of feeds) {
  site.use(feed({
    output,
    query: `type=post lang=${lang}`,
    sort: "date=desc",
    limit: 1000,
    info: { title, description, lang, authorName: "Xúlio Zé", authorUrl: "https://xulioze.com/" },
  }));
}

site.data("year", new Date().getFullYear());

// Fechas de los posts (D9). YAML convierte `2025-10-13` en medianoche UTC, así
// que se formatean en UTC para no mostrar el día anterior
site.filter("isoDate", (date: Date) => date.toISOString().slice(0, 10));
// `13 10 2025`, como en el prototipo
site.filter("dmyDate", (date: Date) => {
  const [y, m, d] = date.toISOString().slice(0, 10).split("-");
  return `${d} ${m} ${y}`;
});

// Dimensiones reales de una imagen de `src/` para og:image:width/height (D6)
site.helper("imageSize", (path: string) => readImageSize(site.src(path)), {
  type: "filter",
});

// Estilos: `src/scss/` solo tiene parciales; se publica `/css/styles.css` con
// su mapa de fuentes
site.use(sass());
site.use(sourceMaps());
site.add("css/styles.scss");

// Web component atproto-comments, servido desde el propio sitio (D16). Solo
// `.ts`: `src/js/` se copia tal cual
const atprotoEntry = Deno.readTextFileSync(site.src("vendor/atproto-comments.ts"));
if (!atprotoEntry.includes(`/@arinspunk/atproto-comments/${ATPROTO_COMMENTS_VERSION}/`)) {
  throw new Error(`src/vendor/atproto-comments.ts no importa la versión ${ATPROTO_COMMENTS_VERSION}`);
}
site.use(esbuild({ extensions: [".ts"] }));
site.add("vendor/atproto-comments.ts");
site.remoteFile(
  "vendor/atproto-comments.css",
  `https://jsr.io/@arinspunk/atproto-comments/${ATPROTO_COMMENTS_VERSION}/src/atproto-comments.css`,
);
site.copy("vendor/atproto-comments.css");

// Recursos estáticos, publicados tal cual en sus rutas actuales
site.copy("img");
site.copy("fonts");
site.copy("js");
site.copy("favicon.ico");
site.copy("humans.txt");
site.copy("robots.txt");

// Componentes del cuerpo de los posts (D6). Todas las transformaciones son
// idempotentes ("añade si falta"). Los enlaces externos se completan también
// en el CV
site.process([".html"], (pages) => {
  for (const page of pages) {
    const isPost = page.data.type === "post";
    if (!isPost && page.data.variant !== "cv") continue;
    const document = page.document;
    const body = document.querySelector(".content.prose");
    if (!body) continue;

    // Enlaces externos en una pestaña nueva
    for (const a of body.querySelectorAll("a[href]")) {
      let url: URL;
      try {
        url = new URL(a.getAttribute("href")!);
      } catch {
        continue; // ruta relativa
      }
      if (!["http:", "https:"].includes(url.protocol) || url.hostname === "xulioze.com") continue;
      if (!a.hasAttribute("target")) a.setAttribute("target", "_blank");
      const rel = (a.getAttribute("rel") ?? "").split(/\s+/).filter(Boolean);
      if (!rel.includes("noopener")) a.setAttribute("rel", [...rel, "noopener"].join(" "));
    }

    if (!isPost) continue;
    const t = page.data.i18n[page.data.lang!];

    // Bloques de código: caja con cabecera (lenguaje + copiar) y código desplazable
    for (const pre of body.querySelectorAll("pre")) {
      if (pre.parentElement?.classList.contains("code")) continue;
      let code = pre.querySelector(":scope > code");
      if (!code) {
        code = document.createElement("code");
        code.append(...pre.childNodes);
        pre.append(code);
      }
      // Markdown termina el contenido de un bloque cercado con un salto de línea
      const last = code.lastChild;
      if (last?.nodeType === 3 && last.textContent!.endsWith("\n")) {
        last.textContent = last.textContent!.slice(0, -1);
      }
      const language = [...code.classList].find((c) => c.startsWith("language-"))?.slice(9);

      const box = document.createElement("div");
      box.className = "code";
      const header = document.createElement("div");
      header.className = "code__header";
      if (language) {
        const label = document.createElement("span");
        label.textContent = language;
        header.append(label);
      }
      // Sin JavaScript no hace nada: js/codigo.js lo muestra
      const button = document.createElement("button");
      button.setAttribute("type", "button");
      button.className = "code__copy";
      button.setAttribute("hidden", "");
      button.setAttribute("data-copied", t.copiedLabel);
      button.textContent = t.copyLabel;
      header.append(button);
      pre.replaceWith(box);
      box.append(header, pre);
    }

    // Imagen sola en un párrafo (Markdown la envuelve en `<p>`): en un `figure`
    for (const p of body.querySelectorAll("p")) {
      const nodes = [...p.childNodes].filter((n) => n.nodeType !== 3 || n.textContent!.trim());
      if (nodes.length === 1 && nodes[0].nodeName === "IMG") {
        const figure = document.createElement("figure");
        figure.append(nodes[0]);
        p.replaceWith(figure);
      }
    }

    // Imágenes: carga diferida y, en su figura, la proporción real del fichero
    for (const img of body.querySelectorAll("img")) {
      if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
      const figure = img.parentElement;
      if (figure?.nodeName !== "FIGURE" || figure.getAttribute("style")?.includes("--ratio")) continue;
      const src = img.getAttribute("src") ?? "";
      const path = new URL(src, `https://xulioze.com${page.data.url}`).pathname;
      let size: { width: number; height: number };
      try {
        size = readImageSize(site.src(decodeURIComponent(path)));
      } catch (error) {
        throw new Error(`${page.sourcePath}: no se puede leer la imagen ${src} (${(error as Error).message})`);
      }
      figure.setAttribute("style", `--ratio: ${size.width} / ${size.height}`);
    }

    // Tablas en un contenedor desplazable
    for (const table of body.querySelectorAll("table")) {
      if (table.parentElement?.classList.contains("table")) continue;
      const wrapper = document.createElement("div");
      wrapper.className = "table";
      table.replaceWith(wrapper);
      wrapper.append(table);
    }

    // Scripts que el cuerpo necesita, una sola vez
    const addScript = (src: string, module = false) => {
      if (document.querySelector(`script[src="${src}"]`)) return;
      const script = document.createElement("script");
      if (module) script.setAttribute("type", "module");
      else script.setAttribute("defer", "");
      script.setAttribute("src", src);
      (module ? document.body : document.head).append(script);
    };
    if (body.querySelector(".code")) addScript("/js/codigo.js");
    if (body.querySelector('script[src^="https://gist.github.com/"]')) addScript("/js/embeds.js");

    // Comentarios del AT Protocol: CSS y JS del componente
    if (body.querySelector("atproto-comments")) {
      if (!document.querySelector('link[href="/vendor/atproto-comments.css"]')) {
        const link = document.createElement("link");
        link.setAttribute("rel", "stylesheet");
        link.setAttribute("href", "/vendor/atproto-comments.css");
        document.head.append(link);
      }
      addScript("/vendor/atproto-comments.js", true);
    }

    // Encabezados enlazables
    const ids = new Set([...document.querySelectorAll("[id]")].map((el) => el.id));
    for (const heading of body.querySelectorAll("h2:not([id]), h3:not([id]), h4:not([id])")) {
      const slug = slugify(heading.textContent ?? "");
      let id = slug;
      for (let n = 2; ids.has(id); n++) id = `${slug}-${n}`;
      ids.add(id);
      heading.id = id;
    }
  }
});

// Versión Markdown de cada post (D7): en la misma ruta con `.md`, con el título
// como `#` y el cuerpo tal como está en la fuente, sin front matter. Netlify la
// sirve como text/markdown con un `_headers` que lista cada fichero
site.process([".html"], (pages, allPages) => {
  const markdownUrls: string[] = [];
  for (const page of pages) {
    if (page.data.type !== "post" || !page.data.url.endsWith(".html")) continue;
    const source = Deno.readTextFileSync(site.src(page.sourcePath));
    const body = test(source) ? extract(source).body : source;
    const url = page.data.url.replace(/\.html$/, ".md");
    allPages.push(Page.create({ url, content: `# ${page.data.title}\n\n${body.trim()}\n` }));
    markdownUrls.push(url);
  }
  const headers = markdownUrls.sort()
    .map((url) => `${url}\n  Content-Type: text/markdown; charset=utf-8\n`).join("\n");
  allPages.push(Page.create({ url: "/_headers", content: headers }));
});

export default site;

/** "¿Y si el valor está en la iteración?" → "y-si-el-valor-esta-en-la-iteracion" */
function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Lee ancho y alto de la cabecera de un PNG, JPEG, GIF o WebP */
function readImageSize(file: string): { width: number; height: number } {
  const bytes = Deno.readFileSync(file);
  const view = new DataView(bytes.buffer);
  const ascii = (offset: number, length: number) =>
    String.fromCharCode(...bytes.subarray(offset, offset + length));

  // PNG: chunk IHDR
  if (view.getUint32(0) === 0x89504e47) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }

  // GIF: pantalla lógica, little-endian
  if (ascii(0, 4) === "GIF8") {
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }

  // WebP: contenedor RIFF con un chunk VP8 (con pérdida), VP8L (sin pérdida) o VP8X (extendido)
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") {
    const chunk = ascii(12, 4);
    if (chunk === "VP8 ") {
      return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
    if (chunk === "VP8L") {
      const bits = view.getUint32(21, true);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8X") {
      const u24 = (o: number) => bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16);
      return { width: u24(24) + 1, height: u24(27) + 1 };
    }
  }

  // JPEG: primer marcador SOF
  if (view.getUint16(0) === 0xffd8) {
    let offset = 2;
    while (offset < bytes.length) {
      const marker = view.getUint16(offset);
      const length = view.getUint16(offset + 2);
      if (marker >= 0xffc0 && marker <= 0xffcf && ![0xffc4, 0xffc8, 0xffcc].includes(marker)) {
        return { height: view.getUint16(offset + 5), width: view.getUint16(offset + 7) };
      }
      offset += 2 + length;
    }
  }

  throw new Error(`No se pueden leer las dimensiones de ${file}`);
}
