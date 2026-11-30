// Сборка статических страниц сайта: node tools/build.mjs
//
// Исходники — в src/: страницы (src/pages) и общие блоки (src/partials).
// Готовые страницы пишутся в корень репозитория, их и отдаёт Caddy.
//
// Что умеют шаблоны:
//   {{inc:footer}}            — вставить src/partials/footer.html
//   {{i:check}} {{i:check:16}} — иконка Lucide из src/icons/check.svg (размер 22 по умолчанию)
//   {{wa}} {{wa:18}}           — значок WhatsApp
//   {{mark}} {{mark:30}}       — знак маяка Lotsman
//   {{ray}}                    — янтарный луч для тёмных блоков
//   {{walink:Текст}}           — ссылка wa.me на номер компании с готовым сообщением
//   {{wa-check}}               — ссылка wa.me с сообщением «Хочу бесплатную проверку…» (главное действие)
//   {{h}}                      — "" на главной и "/" на остальных: ссылки на разделы главной (#check)
//   {{faq-schema}}             — разметка FAQPage для Google из вопросов на странице
//                                (<div class="faq__item"><h3>..</h3><p>..</p></div> или <details>)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = (...p) => path.join(root, "src", ...p);
const PHONE = "77007759815";

const PAGES = [
  ["index.html", "index.html"],
  ["privacy.html", "privacy/index.html"],
  ["404.html", "404.html"],
  ["amocrm.html", "amocrm/index.html"],
  ["bitrix24.html", "bitrix24/index.html"],
  ["crm.html", "crm/index.html"],
  ["whatsapp-crm.html", "whatsapp-crm/index.html"],
  ["amocrm-ili-bitrix24.html", "amocrm-ili-bitrix24/index.html"],
  ["almaty.html", "almaty/index.html"],
  ["astana.html", "astana/index.html"],
];

const icon = (name, size = 22) => {
  const raw = fs.readFileSync(src("icons", `${name}.svg`), "utf8");
  const inner = raw
    .slice(raw.indexOf(">", raw.indexOf("<svg")) + 1, raw.lastIndexOf("</svg>"))
    .trim()
    .replace(/\s*\n\s*/g, "");
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
};
const waPath = fs.readFileSync(src("icons", "whatsapp.svg"), "utf8").match(/ d="([^"]+)"/)[1];
const wa = (size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${waPath}"/></svg>`;
const mark = (size = 28) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true"><polygon points="17,8 44,1 44,17 17,11.5" fill="#F2A33A" fill-opacity=".38"/><rect x="9" y="14" width="7.5" height="25" rx="1.5" fill="currentColor"/><rect x="9" y="31.5" width="22" height="7.5" rx="1.5" fill="currentColor"/><circle cx="12.75" cy="9.75" r="4.25" fill="#F2A33A"/></svg>`;
const ray = `<svg class="ray" viewBox="0 0 240 200" aria-hidden="true"><polygon points="0,200 240,20 240,120" fill="#F2A33A" fill-opacity=".18"/><polygon points="0,200 240,52 240,92" fill="#F2A33A" fill-opacity=".22"/></svg>`;
const waLink = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

// Неразрывные пробелы в суммах и сроках («150 000 ₸», «7 рабочих»), только в тексте страницы:
// атрибуты, <svg> и <script> не трогаем, иначе испортятся координаты иконок и разметка.
const nbspText = (html) => {
  const kept = [];
  const masked = html.replace(/<(script|svg)\b[\s\S]*?<\/\1>/g, (m) => `\u0000${kept.push(m) - 1}\u0000`);
  const fixed = masked.replace(/>([^<]+)</g, (_, t) =>
    `>${t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1&nbsp;").replace(/ ₸/g, "&nbsp;₸")}<`
  );
  return fixed.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[Number(i)]);
};

const plain = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const faqSchema = (html) => {
  const items = [
    ...html.matchAll(/<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g),
    ...html.matchAll(/<div class="faq__item">\s*<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<\/div>/g),
  ];
  if (!items.length) throw new Error("{{faq-schema}} на странице без вопросов");
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([, q, a]) => ({
      "@type": "Question",
      name: plain(q),
      acceptedAnswer: { "@type": "Answer", text: plain(a) },
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
};

// Версия файла в адресе: после правок браузер точно скачает новые стили и скрипт.
const ver = (f) => crypto.createHash("md5").update(fs.readFileSync(path.join(root, f))).digest("hex").slice(0, 10);
const versioned = (html) =>
  html.replace(/"\/(assets\/[a-z0-9/_-]+\.(?:css|js))"/g, (_, f) => `"/${f}?v=${ver(f)}"`);

const render = (tpl, page) => {
  let html = tpl.replace(/\{\{inc:([a-z-]+)\}\}/g, (_, n) => fs.readFileSync(src("partials", `${n}.html`), "utf8").trim());
  html = nbspText(html)
    .replace(/\{\{i:([a-z0-9-]+)(?::(\d+))?\}\}/g, (_, n, s) => icon(n, s ? Number(s) : 22))
    .replace(/\{\{wa(?::(\d+))?\}\}/g, (_, s) => wa(s ? Number(s) : 20))
    .replace(/\{\{mark(?::(\d+))?\}\}/g, (_, s) => mark(s ? Number(s) : 28))
    .replace(/\{\{ray\}\}/g, ray)
    .replace(/\{\{wa-check\}\}/g, waLink("Здравствуйте! Хочу бесплатную проверку отдела продаж"))
    .replace(/\{\{walink:([^}]+)\}\}/g, (_, t) => waLink(t))
    .replace(/\{\{h\}\}/g, page === "index.html" ? "" : "/");
  if (html.includes("{{faq-schema}}")) html = html.replace("{{faq-schema}}", faqSchema(html));
  return versioned(html);
};

// ONLY=index.html,404.html — собрать только эти страницы (для проверки).
const only = process.env.ONLY ? process.env.ONLY.split(",") : null;
for (const [from, to] of PAGES.filter(([f]) => !only || only.includes(f))) {
  const html = render(fs.readFileSync(src("pages", from), "utf8"), from);
  const left = html.match(/\{\{[^}]*\}\}/);
  if (left) throw new Error(`${from}: не подставлено ${left[0]}`);
  fs.mkdirSync(path.dirname(path.join(root, to)), { recursive: true });
  fs.writeFileSync(path.join(root, to), html);
  console.log("ok", to, html.length);
}
