/**
 * Convierte el cuerpo HTML de los posts a Markdown (cambio migrate-posts-to-markdown).
 *
 *   deno run -A scripts/html-to-markdown.ts [--post <id>] [--check] [--html-only]
 *
 * Lee cada `src/posts/<id>/<lang>.html` y escribe `<lang>.md` al lado, con el
 * front matter copiado byte a byte. Convierte el cuerpo bloque a bloque (D1):
 * cada bloque se intenta en Markdown, después en Markdown con HTML en línea y,
 * si ninguno da el mismo HTML, se queda como HTML (D7). Cada candidato se
 * renderiza con el markdown-it de Lume y se compara con el original tras
 * aplicar a los dos lados lo que añade el build (D3). Al final se compara
 * también el post entero.
 *
 *   --post <id>   solo ese post (sus tres idiomas)
 *   --check       no escribe nada; solo informa
 *   --html-only   todo el cuerpo como HTML, sin convertir (para probar el recorrido)
 */
import { DOMParser } from "lume/deps/dom.ts";
import { markdownIt, markdownItAttrs, markdownItDeflist } from "lume/deps/markdown_it.ts";
import { parseArgs } from "jsr:@std/cli@1.0.6/parse-args";
import { join } from "jsr:@std/path@1.0.6";

// deno-lint-ignore no-explicit-any
type El = any;

const SITE = "https://xulioze.com";
const POSTS = "src/posts";

/** D6: el único enlace roto (en `claude-talk-to-figma-mcp/es`) */
const HREF_FIXES: [string, string][] = [['href="ht""tps://', 'href="https://']];

/** Lo mismo que hace `site.markdown` en Lume 3.2.5 (plugins/markdown.ts) */
const md = markdownIt({ html: true });
md.disable("code");
md.use(markdownItAttrs);
md.use(markdownItDeflist);

const COPY_SVG = Deno.readTextFileSync("src/_includes/partials/copy-button.svg").trim();
const COPY_LABEL: Record<string, string> = { es: "Copiar código", en: "Copy code", pt: "Copiar código" };
const TEMPLATE_IDS = ["downloadMarkdown"];

const WS = /[ \t\n\r\f]+/g;
const trimWS = (s: string) => s.replace(/^[ \t\n\r\f]+|[ \t\n\r\f]+$/g, "");
const RAW = new Set(["pre", "code", "script", "style", "textarea"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "body", "caption", "dd", "details", "div", "dl", "dt",
  "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header",
  "hr", "li", "main", "nav", "ol", "p", "pre", "section", "table", "tbody", "td", "tfoot", "th",
  "thead", "tr", "ul",
]);
/** Bloques HTML de CommonMark que terminan en su etiqueta de cierre (tipo 1) */
const TYPE1 = new Set(["pre", "script", "style", "textarea"]);
/** Bloques HTML de CommonMark que terminan en una línea en blanco (tipo 6) */
const TYPE6 = new Set([
  "address", "article", "aside", "base", "basefont", "blockquote", "body", "caption", "center", "col",
  "colgroup", "dd", "details", "dialog", "dir", "div", "dl", "dt", "fieldset", "figcaption", "figure",
  "footer", "form", "frame", "frameset", "h1", "h2", "h3", "h4", "h5", "h6", "head", "header", "hr",
  "html", "iframe", "legend", "li", "link", "main", "menu", "menuitem", "nav", "noframes", "ol",
  "optgroup", "option", "p", "param", "search", "section", "summary", "table", "tbody", "td", "tfoot",
  "th", "thead", "title", "tr", "track", "ul",
]);

class Unsupported extends Error {}
const no = (why: string): never => {
  throw new Unsupported(why);
};

const tagOf = (el: El): string => el.tagName.toLowerCase();
const isEl = (n: El) => n.nodeType === 1;
const isBlank = (n: El) => n.nodeType === 3 && !trimWS(n.textContent);
const elements = (el: El): El[] => [...el.childNodes].filter(isEl);
const attrsOf = (el: El): Record<string, string> =>
  Object.fromEntries([...el.attributes].map((a: El) => [a.name, a.value]));

export function parseBody(html: string): El {
  return new DOMParser().parseFromString(`<body>${html}</body>`, "text/html")!.body;
}

// --- Lo que añade el build (copia del procesador de `_config.ts`, sin los id) ---

function external(href: string): boolean {
  try {
    const url = new URL(href);
    return ["http:", "https:"].includes(url.protocol) && url.hostname !== "xulioze.com";
  } catch {
    return false;
  }
}

export function applyBuild(body: El, lang: string) {
  const document = body.ownerDocument;
  for (const pre of body.querySelectorAll("pre")) {
    pre.classList.add("c-post__prompt", "c-post__prompt--scroll");
    let code = pre.querySelector(":scope > code");
    if (!code) {
      code = document.createElement("code");
      code.append(...pre.childNodes);
      pre.append(code);
    }
    code.classList.add("c-post__prompt-code");
    const last = code.lastChild;
    if (last?.nodeType === 3 && last.textContent.endsWith("\n")) {
      last.textContent = last.textContent.slice(0, -1);
    }
    if (!pre.querySelector(":scope > button.c-post__copy-btn")) {
      const button = document.createElement("button");
      button.className = "c-post__copy-btn";
      button.setAttribute("aria-label", COPY_LABEL[lang]);
      button.innerHTML = COPY_SVG;
      pre.prepend(button);
    }
  }
  for (const p of body.querySelectorAll("p")) {
    const nodes = [...p.childNodes].filter((n: El) => n.nodeType !== 3 || n.textContent.trim());
    if (nodes.length === 1 && nodes[0].nodeName === "IMG") p.replaceWith(...p.childNodes);
  }
  for (const img of body.querySelectorAll("img")) {
    if (img.closest("figure.c-post__body-img")) continue;
    img.classList.add("c-post__body-img");
    if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
  }
  for (const a of body.querySelectorAll("a[href]")) {
    if (!external(a.getAttribute("href"))) continue;
    if (!a.hasAttribute("target")) a.setAttribute("target", "_blank");
    const rel = (a.getAttribute("rel") ?? "").split(/\s+/).filter(Boolean);
    if (!rel.includes("noopener")) a.setAttribute("rel", [...rel, "noopener"].join(" "));
  }
  for (const table of body.querySelectorAll("table")) table.classList.add("c-post__table");
}

// --- Forma canónica (D3) ------------------------------------------------------

function normUrl(value: string, page: string): string {
  if (value.startsWith("#")) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:/i.test(value)) return value;
  try {
    const url = new URL(value, SITE + page);
    return url.origin === SITE ? url.pathname + url.search + url.hash : value;
  } catch {
    return value;
  }
}

function canonEl(el: El, page: string, raw: boolean): string {
  const tag = tagOf(el);
  const attrs = attrsOf(el);
  const parts: string[] = [];
  for (const name of Object.keys(attrs).sort()) {
    let value = attrs[name];
    if (name === "class") {
      value = value.split(/\s+/).filter(Boolean).sort().join(" ");
      if (!value) continue;
    }
    if (name === "href" || name === "src") value = normUrl(value, page);
    parts.push(` ${name}=${JSON.stringify(value)}`);
  }
  const open = `<${tag}${parts.join("")}>`;
  if (VOID.has(tag)) return open;
  return `${open}${canonKids(el, page, raw || RAW.has(tag))}</${tag}>`;
}

function canonKids(el: El, page: string, raw: boolean): string {
  const tag = tagOf(el);
  const nodes = [...el.childNodes].filter((n: El) => n.nodeType === 1 || n.nodeType === 3);
  if (raw) {
    return nodes.map((n: El) => (n.nodeType === 3 ? n.textContent : canonEl(n, page, true))).join("");
  }
  // Un elemento sin más texto que espacios (p. ej. el separador): vacío
  if (nodes.every((n: El) => isBlank(n))) return "";
  const blockEdge = BLOCK.has(tag);
  const isBlockEl = (n: El) => n && n.nodeType === 1 && BLOCK.has(tagOf(n));
  return nodes.map((n: El, i: number) => {
    if (n.nodeType === 1) return canonEl(n, page, false);
    let t = n.textContent.replace(WS, " ");
    if (tag === "body" && !t.trim()) return "";
    const prevBlock = i === 0 ? blockEdge : isBlockEl(nodes[i - 1]);
    const nextBlock = i === nodes.length - 1 ? blockEdge : isBlockEl(nodes[i + 1]);
    if (prevBlock) t = t.replace(/^ /, "");
    if (nextBlock) t = t.replace(/ $/, "");
    return t;
  }).join("");
}

/** Forma canónica de un fragmento HTML tal y como lo publicaría el build */
export function canonical(html: string, page: string, lang: string): string {
  const body = parseBody(html);
  applyBuild(body, lang);
  return canonKids(body, page, false);
}

export function renderMarkdown(source: string): string {
  return md.render(source);
}

// --- HTML → Markdown -------------------------------------------------------------

type Mode = "md" | "inline-html";

const escAttr = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function openTag(el: El, drop: (name: string, value: string) => boolean = () => false): string {
  const attrs = Object.entries(attrsOf(el)).filter(([n, v]) => !drop(n, v));
  // Con comillas simples si el valor tiene comillas dobles (p. ej. el JSON de `strings`)
  const quote = (v: string) =>
    v.includes('"') && !v.includes("'") ? `'${v.replace(/&/g, "&amp;")}'` : `"${escAttr(v)}"`;
  return `<${tagOf(el)}${attrs.map(([n, v]) => ` ${n}=${quote(v)}`).join("")}>`;
}

/** Atributos de un `img` que añade el build (si no está en una figura del sitio) */
const imgBuildAttr = (name: string, value: string) =>
  (name === "class" && value === "c-post__body-img") || (name === "loading" && value === "lazy");

function escText(t: string, collapse = true): string {
  if (collapse) t = t.replace(WS, " ");
  return t
    .replace(/[\\`*_[\]<{~|]/g, "\\$&")
    .replace(/&(?=#?[a-zA-Z0-9]+;)/g, "\\&");
}

/** Lo que a principio de línea abriría otro bloque */
function escLineStart(line: string): string {
  return line
    .replace(/^([ \t]*)([#>+=:-])/, "$1\\$2")
    .replace(/^([ \t]*\d+)([.)])/, "$1\\$2");
}

function droppableLinkAttr(a: Record<string, string>, name: string): boolean {
  if (!external(a.href ?? "")) return false;
  if (name === "target") return a.target === "_blank";
  if (name === "rel") return a.rel.split(/\s+/).filter(Boolean).every((r) => r === "noopener");
  return false;
}

function mdCode(text: string): string {
  if (!text || text.includes("\n")) no("code vacío o con saltos de línea");
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((m) => m.length));
  const fence = "`".repeat(longest + 1);
  const pad = /^`|`$/.test(text) || (/^ .*[^ ].* $/s.test(text)) ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

function imgSrc(src: string, page: string): string {
  return normUrl(src, page);
}

function mdImage(el: El, page: string): string {
  const a = attrsOf(el);
  const allowed = ["src", "alt", "title", "width", "height", "class", "loading"];
  if (Object.keys(a).some((n) => !allowed.includes(n))) no("img con otros atributos");
  if (a.class !== undefined && a.class !== "c-post__body-img") no("img con clase");
  if (a.loading !== undefined && a.loading !== "lazy") no("img con loading");
  if (a.alt === undefined || !a.src) no("img sin alt o sin src");
  const src = imgSrc(a.src, page);
  if (/[\s()<>]/.test(src)) no("src con espacios o paréntesis");
  const title = a.title !== undefined ? ` "${a.title.replace(/["\\]/g, "\\$&")}"` : "";
  const extra = ["width", "height"].filter((n) => a[n] !== undefined).map((n) => `${n}="${escAttr(a[n])}"`);
  return `![${escText(a.alt)}](${src}${title})${extra.length ? `{${extra.join(" ")}}` : ""}`;
}

function inline(nodes: El[], mode: Mode, page: string, raw = false): string {
  let out = "";
  for (const n of nodes) {
    if (n.nodeType === 8) continue; // comentarios: no se publican de forma visible
    if (n.nodeType === 3) {
      out += escText(n.textContent, !raw);
      continue;
    }
    if (n.nodeType !== 1) no(`nodo de tipo ${n.nodeType}`);
    const tag = tagOf(n);
    const a = attrsOf(n);
    const names = Object.keys(a);
    const kids = [...n.childNodes];

    if (mode === "md" && !raw) {
      if (tag === "a" && a.href && !/[<>\n]/.test(a.href) && !/\n/.test(a.title ?? "") &&
        names.every((x) => x === "href" || x === "title" || droppableLinkAttr(a, x))) {
        const dest = /[\s()]/.test(a.href) ? `<${a.href}>` : a.href;
        const title = a.title !== undefined ? ` "${a.title.replace(/["\\]/g, "\\$&")}"` : "";
        out += `[${inline(kids, mode, page)}](${dest}${title})`;
        continue;
      }
      if ((tag === "em" || tag === "strong") && !names.length) {
        const inner = inline(kids, mode, page);
        if (!inner || /^[ \t\n]|[ \t\n]$/.test(inner)) no(`${tag} vacío o con espacios en los bordes`);
        const mark = tag === "em" ? "*" : "**";
        out += `${mark}${inner}${mark}`;
        continue;
      }
      if (tag === "code" && !names.length && kids.every((k: El) => k.nodeType === 3)) {
        out += mdCode(n.textContent);
        continue;
      }
      if (tag === "br" && !names.length) {
        out += "\\\n";
        continue;
      }
      if (tag === "img") {
        out += mdImage(n, page);
        continue;
      }
    }

    // HTML en línea; el texto de dentro sigue siendo Markdown
    if (tag === "img") out += openTag(n, imgBuildAttr);
    else if (tag === "a") out += openTag(n, (x) => droppableLinkAttr(a, x)) + inline(kids, mode, page, raw) + "</a>";
    else if (VOID.has(tag)) out += openTag(n);
    else out += openTag(n) + inline(kids, mode, page, raw || RAW.has(tag)) + `</${tag}>`;
  }
  return out;
}

/** Párrafo o texto de un elemento: líneas ya escapadas a principio de línea */
function inlineLines(nodes: El[], mode: Mode, page: string): string[] {
  if (nodes.some((n: El) => isEl(n) && BLOCK.has(tagOf(n)))) no("bloque dentro de texto");
  const text = trimWS(inline(nodes, mode, page));
  if (text.endsWith("\\")) no("salto de línea al final");
  return text ? text.split("\n").map(escLineStart) : [];
}

interface Ctx {
  /** Tipo de la lista Markdown anterior, para alternar el marcador */
  prevList?: string;
  alt?: boolean;
}

function list(el: El, mode: Mode, page: string, alt: boolean): string[] {
  const ordered = tagOf(el) === "ol";
  const a = attrsOf(el);
  if (Object.keys(a).some((n) => !(ordered && n === "start"))) no("lista con atributos");
  let n = a.start ? Number(a.start) : 1;
  const lines: string[] = [];
  for (const child of el.childNodes) {
    if (isBlank(child) || child.nodeType === 8) continue;
    if (!isEl(child) || tagOf(child) !== "li") no("lista con algo que no es li");
    if (child.attributes.length) no("li con atributos");
    const nodes = [...child.childNodes];
    const split = nodes.findIndex((k: El) => isEl(k) && ["ul", "ol"].includes(tagOf(k)));
    const head = split < 0 ? nodes : nodes.slice(0, split);
    const tail = split < 0 ? [] : nodes.slice(split);
    if (tail.some((k: El) => !isBlank(k) && !(isEl(k) && ["ul", "ol"].includes(tagOf(k))))) {
      no("texto después de una lista anidada");
    }
    const marker = ordered ? `${n++}${alt ? ")" : "."}` : alt ? "*" : "-";
    const pad = " ".repeat(marker.length + 1);
    const text = inlineLines(head, mode, page);
    lines.push(text.length ? `${marker} ${text[0]}` : marker, ...text.slice(1).map((l) => pad + l));
    for (const sub of tail.filter(isEl)) lines.push(...list(sub, mode, page, false).map((l) => pad + l));
  }
  return lines;
}

function table(el: El, mode: Mode, page: string): string {
  const strict = (e: El) => {
    if (e.attributes.length) no(`${tagOf(e)} con atributos`);
    for (const k of e.childNodes) if (!isEl(k) && !isBlank(k)) no("texto suelto en la tabla");
    return elements(e);
  };
  const parts = strict(el);
  if (parts.length !== 2 || tagOf(parts[0]) !== "thead" || tagOf(parts[1]) !== "tbody") no("tabla sin thead + tbody");
  const row = (tr: El, cell: string) => {
    if (tagOf(tr) !== "tr") no("fila que no es tr");
    return strict(tr).map((c: El) => {
      if (tagOf(c) !== cell) no(`celda que no es ${cell}`);
      const text = inlineLines([...c.childNodes], mode, page);
      if (text.length > 1) no("celda con saltos de línea");
      return text[0] ?? "";
    });
  };
  const head = strict(parts[0]);
  if (head.length !== 1) no("thead con más de una fila");
  const h = row(head[0], "th");
  const rows = strict(parts[1]).map((tr: El) => row(tr, "td"));
  if (rows.some((r: string[]) => r.length !== h.length)) no("filas de distinto ancho");
  const line = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [line(h), line(h.map(() => "---")), ...rows.map(line)].join("\n");
}

function block(el: El, mode: Mode, page: string, ctx: Ctx): string {
  const tag = tagOf(el);
  const a = attrsOf(el);
  const names = Object.keys(a);
  switch (tag) {
    case "p": {
      if (names.length) no("p con atributos");
      const lines = inlineLines([...el.childNodes], mode, page);
      if (!lines.length) no("p vacío");
      return lines.join("\n");
    }
    case "h2":
    case "h3":
    case "h4": {
      if (names.some((n) => n !== "id" && n !== "class")) no("encabezado con atributos");
      const lines = inlineLines([...el.childNodes], mode, page);
      if (lines.length !== 1) no("encabezado vacío o de varias líneas");
      // El escape de principio de línea no hace falta tras `## `, pero sí el `#` final
      const text = lines[0].replace(/^\\([#>+=:-])/, "$1").replace(/^(\d+)\\([.)])/, "$1$2")
        .replace(/#$/, "\\#");
      const extra = [
        ...(a.id ? [`#${a.id}`] : []),
        ...(a.class ?? "").split(/\s+/).filter(Boolean).map((c) => `.${c}`),
      ];
      return `${"#".repeat(Number(tag[1]))} ${text}${extra.length ? ` {${extra.join(" ")}}` : ""}`;
    }
    case "img":
      return mode === "md" ? mdImage(el, page) : openTag(el, imgBuildAttr);
    case "pre": {
      if (names.some((n) => n !== "class")) no("pre con atributos");
      if ((a.class ?? "").split(/\s+/).some((c) => c && !["c-post__prompt", "c-post__prompt--scroll"].includes(c))) {
        no("pre con otras clases");
      }
      const kids = [...el.childNodes].filter((k: El) => !(isEl(k) && tagOf(k) === "button" && k.classList.contains("c-post__copy-btn")));
      let text: string;
      if (kids.length === 1 && isEl(kids[0]) && tagOf(kids[0]) === "code") {
        const code = kids[0];
        const ca = attrsOf(code);
        if (Object.keys(ca).some((n) => n !== "class") || (ca.class && ca.class !== "c-post__prompt-code")) {
          no("code con atributos");
        }
        if (!code.childNodes.length || [...code.childNodes].some((k: El) => k.nodeType !== 3)) no("code con elementos");
        text = code.textContent;
      } else if (kids.every((k: El) => k.nodeType === 3)) {
        text = el.textContent;
      } else {
        return no("pre con elementos");
      }
      const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((m) => m.length));
      const fence = "`".repeat(Math.max(3, longest + 1));
      return `${fence}\n${text}\n${fence}`;
    }
    case "ul":
    case "ol": {
      const alt = ctx.prevList === tag ? !ctx.alt : false;
      const out = list(el, mode, page, alt).join("\n");
      ctx.alt = alt;
      return out;
    }
    case "blockquote": {
      if (names.length) no("blockquote con atributos");
      const paras = [...el.childNodes].filter((k: El) => !isBlank(k));
      if (!paras.length || paras.some((k: El) => !isEl(k) || tagOf(k) !== "p" || k.attributes.length)) {
        no("blockquote con algo que no es p");
      }
      return paras.map((p: El) => {
        const lines = inlineLines([...p.childNodes], mode, page);
        if (!lines.length) no("p vacío en blockquote");
        return lines.map((l) => `> ${l}`).join("\n");
      }).join("\n>\n");
    }
    case "hr":
      if (names.length) no("hr con atributos");
      return "---";
    case "table":
      return table(el, mode, page);
    case "div": {
      if (names.some((n) => n !== "class")) no("div con atributos");
      const kids = [...el.childNodes].filter((k: El) => !isBlank(k));
      if (kids.length !== 1 || !isEl(kids[0]) || tagOf(kids[0]) !== "table") no("div sin una sola tabla");
      return `${openTag(el)}\n\n${table(kids[0], mode, page)}\n\n</div>`;
    }
    default:
      return no(`<${tag}> no se convierte`);
  }
}

/** El bloque como HTML, con la forma que markdown-it publica tal cual (D7) */
function rawBlock(el: El): string {
  const tag = tagOf(el);
  const clone = el.cloneNode(true);
  // Lo que añade el build no hace falta en la fuente
  const imgs = tag === "img" ? [clone] : [...clone.querySelectorAll("img")];
  for (const img of imgs) {
    if (img.closest?.("figure.c-post__body-img")) continue;
    img.classList.remove("c-post__body-img");
    if (!img.classList.length) img.removeAttribute("class");
    if (img.getAttribute("loading") === "lazy") img.removeAttribute("loading");
  }
  if (TYPE1.has(tag)) return clone.outerHTML;
  const html = TYPE6.has(tag) ? clone.outerHTML : VOID.has(tag) ? openTag(clone) : `${openTag(clone)}\n${clone.innerHTML}</${tag}>`;
  // Sin líneas en blanco fuera de los `<pre>`: el bloque HTML terminaría ahí
  return html.split(/(<pre[\s\S]*?<\/pre>)/i)
    .map((part, i) => (i % 2 ? part : part.replace(/\n[ \t]*(?=\n)/g, "")))
    .join("");
}

// --- Encabezados (D2, D3) ------------------------------------------------------------

/** "¿Y si el valor está en la iteración?" → "y-si-el-valor-esta-en-la-iteracion" (como `_config.ts`) */
function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Encabezados cuyo `id` es el mismo que les daría el build si no lo tuvieran */
function removableIds(body: El): Set<El> {
  const headings = [...body.querySelectorAll("h2, h3, h4")];
  const removable = new Set(headings.filter((h: El) => h.id && slugify(h.textContent) === h.id));
  for (;;) {
    const ids = new Set([
      ...TEMPLATE_IDS,
      ...[...body.querySelectorAll("[id]")].filter((e: El) => !removable.has(e)).map((e: El) => e.id),
    ]);
    const wrong: El[] = [];
    for (const h of headings) {
      if (h.id && !removable.has(h)) continue;
      const slug = slugify(h.textContent);
      let id = slug;
      for (let n = 2; ids.has(id); n++) id = `${slug}-${n}`;
      ids.add(id);
      if (removable.has(h) && id !== h.id) wrong.push(h);
    }
    if (!wrong.length) return removable;
    wrong.forEach((h) => removable.delete(h));
  }
}

// --- Conversión de un post -----------------------------------------------------------

export interface Report {
  file: string;
  blocks: number;
  md: number;
  inlineHtml: { tag: string; why: string }[];
  html: { tag: string; why: string }[];
}

export function convert(source: string, file: string, opts: { htmlOnly?: boolean } = {}) {
  for (const [from, to] of HREF_FIXES) source = source.replaceAll(from, to);
  const end = source.indexOf("\n---\n", 3);
  if (!source.startsWith("---\n") || end < 0) throw new Error(`${file}: sin front matter`);
  const frontMatter = source.slice(0, end + 5);
  const page = frontMatter.match(/^url: (.+)$/m)?.[1] ?? fail(file, "sin url");
  const lang = frontMatter.match(/^lang: (\w+)$/m)?.[1] ?? fail(file, "sin lang");

  const body = parseBody(source.slice(end + 5));
  for (const h of removableIds(body)) h.removeAttribute("id");

  const report: Report = { file, blocks: 0, md: 0, inlineHtml: [], html: [] };
  const out: string[] = [];
  const ctx: Ctx = {};
  for (const node of body.childNodes) {
    if (isBlank(node) || node.nodeType === 8) continue;
    if (!isEl(node)) fail(file, `texto suelto en el primer nivel: ${JSON.stringify(node.textContent.trim())}`);
    report.blocks++;
    const tag = tagOf(node);
    const expected = canonical(node.outerHTML, page, lang);
    const same = (src: string) => canonical(md.render(src), page, lang) === expected;

    let chosen: string | undefined;
    let why = "";
    if (!opts.htmlOnly) {
      for (const mode of ["md", "inline-html"] as Mode[]) {
        try {
          const src = block(node, mode, page, { ...ctx });
          if (same(src)) {
            chosen = src;
            block(node, mode, page, ctx); // actualiza el marcador de lista
            if (mode === "md") report.md++;
            else report.inlineHtml.push({ tag, why });
            break;
          }
          why ||= "no da el mismo HTML";
        } catch (e) {
          if (!(e instanceof Unsupported)) throw e;
          why ||= e.message;
        }
      }
    } else {
      why = "--html-only";
    }
    if (chosen === undefined) {
      chosen = rawBlock(node);
      if (!same(chosen)) fail(file, `el bloque <${tag}> tampoco da el mismo HTML como HTML:\n${chosen.slice(0, 300)}`);
      report.html.push({ tag, why });
    }
    if (!["ul", "ol"].includes(tag) || chosen.startsWith("<")) ctx.prevList = undefined;
    else ctx.prevList = tag;
    out.push(chosen);
  }

  const markdown = out.join("\n\n") + "\n";
  // El post entero: cubre las interacciones entre bloques
  if (canonical(md.render(markdown), page, lang) !== canonical(body.innerHTML, page, lang)) {
    fail(file, "el post entero no da el mismo HTML, aunque cada bloque sí");
  }
  return { text: `${frontMatter}\n${markdown}`, report };
}

function fail(file: string, msg: string): never {
  throw new Error(`${file}: ${msg}`);
}

// --- CLI -----------------------------------------------------------------------------

if (import.meta.main) {
  const args = parseArgs(Deno.args, { string: ["post"], boolean: ["check", "html-only"] });
  const dirs: string[] = [];
  for await (const d of Deno.readDir(POSTS)) {
    if (d.isDirectory && (!args.post || d.name === args.post)) dirs.push(d.name);
  }
  if (!dirs.length) throw new Error(`No hay posts${args.post ? ` con id ${args.post}` : ""}`);

  const reports: Report[] = [];
  for (const dir of dirs.sort()) {
    for (const lang of ["es", "en", "pt"]) {
      const file = join(POSTS, dir, `${lang}.html`);
      let source: string;
      try {
        source = await Deno.readTextFile(file);
      } catch {
        continue;
      }
      const { text, report } = convert(source, file, { htmlOnly: args["html-only"] });
      reports.push(report);
      if (!args.check) await Deno.writeTextFile(join(POSTS, dir, `${lang}.md`), text);
    }
  }

  const group = (items: { tag: string; why: string }[]) => {
    const m = new Map<string, number>();
    for (const { tag, why } of items) m.set(`<${tag}> ${why}`, (m.get(`<${tag}> ${why}`) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} × ${k}`);
  };
  for (const r of reports) {
    const line = `${r.file}: ${r.blocks} bloques · ${r.md} Markdown · ${r.inlineHtml.length} con HTML en línea · ${r.html.length} HTML`;
    console.log(line);
    for (const g of group(r.inlineHtml)) console.log(`    en línea: ${g}`);
    for (const g of group(r.html)) console.log(`    HTML:     ${g}`);
  }
  const sum = (f: (r: Report) => number) => reports.reduce((s, r) => s + f(r), 0);
  console.log(`\n# Total: ${reports.length} posts, ${sum((r) => r.blocks)} bloques`);
  console.log(`  Markdown: ${sum((r) => r.md)}`);
  console.log(`  Markdown con HTML en línea: ${sum((r) => r.inlineHtml.length)}`);
  for (const g of group(reports.flatMap((r) => r.inlineHtml))) console.log(`    ${g}`);
  console.log(`  HTML: ${sum((r) => r.html.length)}`);
  for (const g of group(reports.flatMap((r) => r.html))) console.log(`    ${g}`);
  if (args.check) console.log("\n(--check: no se ha escrito nada)");
}
