# Сайт Lotsman Analytics

Сайт ИП Lotsman Analytics: внедрение amoCRM и Битрикс24, калькулятор потерь, пакеты (без цен),
страницы услуг для поиска, реквизиты и политика конфиденциальности (нужна для проверки WhatsApp Business API в Wazzup и Meta).

## Что внутри

| Путь                         | Что это                                                               |
| ---------------------------- | --------------------------------------------------------------------- |
| `src/pages/*.html`           | Исходники страниц — **правки делаются здесь**                         |
| `src/partials/*.html`        | Общие блоки: шапка, подвал, блок контактов, общая часть `<head>`      |
| `src/icons/*.svg`            | Иконки Lucide (ISC) и значок WhatsApp (Simple Icons, CC0)             |
| `tools/build.mjs`            | Сборка: `node tools/build.mjs` пишет готовые страницы в корень        |
| `index.html`, `*/index.html` | Готовые страницы (не править руками — перезапишутся сборкой)          |
| `assets/system.css`, `system.js`, `ui/`, `motion/`, `layout/`, `moments/`, `backgrounds/`, `icons/icon.css` | Дизайн-система taste-skill — файлы кита, **не править** (проверки скилла это запрещают) |
| `assets/site.css`            | Свои стили сайта поверх системы: шрифт Onest, калькулятор, «Карта утечек», реквизиты, текстовые страницы |
| `assets/site.js`             | Калькулятор потерь (меню, нижнюю кнопку и анимации ведут скрипты системы) |
| `.taste-skill/waivers.json`  | Обоснованные исключения проверок скилла (реквизиты Meta, длина заголовка) |
| `Caddyfile`, `Dockerfile`    | Веб-сервер Caddy для Railway                                          |

После правок в `src/` или `assets/` запустите `node tools/build.mjs` и закоммитьте и исходники, и
готовые страницы. Сборка сама ставит версию (`?v=`) ко всем стилям и скриптам в страницах, чтобы браузеры
не держали старые.

## Дизайн: taste-skill

Главная собрана по скиллу [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) (версия в
`skills-lock.json`): тип страницы «service», первый экран `split`, шапка `nav-split`, финал `close-type`,
подвал `footer-visit`, ритм `surface-pairs`, кнопки `arrow`, движение — `pinned-chapters` в блоке «Процесс».
Цвета бренда (песочный, тёмно-синий, янтарный акцент) пропущены через `start.mjs brand`. Шрифт — Onest:
предложенные скиллом пары (Vollkorn, Albert Sans, Zilla Slab) не рисуют кириллицу.

Логика главной для заявок: первый экран (что делаем + проверка бесплатно) → где теряются заявки (переписка
в WhatsApp) → калькулятор потерь в тенге → бесплатная проверка (Карта утечек, Техосмотр) → что настраиваем
→ 7 дней по шагам → пакеты → гарантии в договоре → вопросы → финальный призыв с тремя шагами «что будет
после сообщения». Главное действие везде одно — «Получить бесплатную проверку» (WhatsApp), на телефоне оно
закреплено внизу экрана.

Проверить главную после правок (нужен установленный скилл: `npx skills add Leonxlnx/taste-skill`):

```bash
S=.claude/skills/design-taste-frontend
node $S/scripts/copy-lint.mjs index.html --kind service
node $S/scripts/gate.mjs index.html          # последняя строка должна быть GATE: PASS
```

В `Caddyfile` в CSP разрешены два встроенных скрипта системы по их sha256. Если они поменяются (их текст в
`src/partials/head.html` и `src/pages/index.html`), пересчитайте хеши, иначе браузер их заблокирует.

## Страницы для поиска Google

| Адрес                    | Под какие запросы                                             |
| ------------------------ | ------------------------------------------------------------- |
| `/`                      | внедрение amoCRM и Битрикс24 в Казахстане                     |
| `/amocrm/`               | внедрение и настройка amoCRM, amoCRM Казахстан / Алматы       |
| `/bitrix24/`             | внедрение и настройка Битрикс24, Битрикс24 Казахстан          |
| `/crm/`                  | подключить CRM, CRM-система для бизнеса                       |
| `/whatsapp-crm/`         | подключить WhatsApp к amoCRM / Битрикс24, Wazzup              |
| `/amocrm-ili-bitrix24/`  | amoCRM или Битрикс24, что выбрать                             |
| `/almaty/`               | внедрение amoCRM / Битрикс24 в Алматы                         |
| `/astana/`               | внедрение amoCRM / Битрикс24 в Астане                         |

У каждой страницы свой title, description, canonical и разметка schema.org (Service или Article,
хлебные крошки, FAQPage — собирается из вопросов `<details>` на странице). Новую страницу добавьте в
`PAGES` в `tools/build.mjs`, в `sitemap.xml` и в `COPY` в `Dockerfile`.

## Подвал для проверки Meta

Блок «Реквизиты» в подвале повторяет «Сведения о компании» из бизнес-портфолио Meta
(ID 1103492265369557) построчно, с теми же подписями:

```
Зарегистрированное название компании
ИП Lotsman Analytics
Адрес
район Ауэзовский, улица Жандосова, дом 98
Жандосов, 98
Алматы, Алматы 050042
Казахстан
Телефон компании
+77007759815
Сайт
https://lotsman.kz/
Номер налогоплательщика
991214300516
```

Если в портфолио что-то поменяется, правьте подвал (`index.html`, `privacy/index.html`, `404.html`) и
таблицу в разделе 1 политики.

## Локальный просмотр

```bash
python3 -m http.server 8000   # затем открыть http://localhost:8000 (без заголовков Caddy)
```

## Публикация

Railway, проект `lotsman-site`: сервис собирается из `Dockerfile` этого репозитория. Порт берётся из
`$PORT`, HTTPS выдаёт Railway.

### Домен lotsman.kz

Домен куплен в ps.kz, DNS-зона — на серверах ps.kz. В Railway добавлены `lotsman.kz` и `www.lotsman.kz`,
сертификаты выпущены. `www.lotsman.kz` переадресуется на `https://lotsman.kz` (см. `Caddyfile`).

| Тип   | Имя (хост)             | Значение                                                                  |
| ----- | ---------------------- | ------------------------------------------------------------------------- |
| A     | `@` (lotsman.kz)       | `69.46.46.91` — IP адреса `u6rqhqtv.up.railway.app`                       |
| TXT   | `_railway-verify`      | `railway-verify=42856135212e9f834d9cb4d5fdbda11e562919d3fafd49e760948d842e3317ea` |
| CNAME | `www`                  | `z7ab4rp3.up.railway.app`                                                 |
| TXT   | `_railway-verify.www`  | `railway-verify=795243b5cca335790feb4d1973ba5bcd7165c2ff994c017dfb2197e000ac15cc` |

Корень домена смотрит на Railway через A-запись: DNS ps.kz не даёт CNAME на `@`. Railway официально
поддерживает для корня только CNAME flattening или ALIAS, поэтому если Railway сменит IP, lotsman.kz
перестанет открываться (www продолжит работать). Проверка: `u6rqhqtv.up.railway.app` должен
резолвиться в тот же IP, что и `lotsman.kz`. Надёжное решение — перенести DNS на Cloudflare и поставить
CNAME `@` → `u6rqhqtv.up.railway.app`.

Запись `mail.lotsman.kz` из шаблона ps.kz тоже указывает на IP сайта, поэтому почта на `@lotsman.kz`
сейчас не работает. Для доменной почты её нужно настроить отдельно.

Статус домена и сертификата: Railway → проект `lotsman-site` → сервис `web` → Settings → Networking.

### Подтверждение домена в Meta

Meta Business Manager → Настройки компании → Безопасность бренда → Домены → «Добавить» → способ
«Мета-тег». Скопированный тег `<meta name="facebook-domain-verification" ...>` вставить в `<head>`
файла `index.html` и выложить.

## Лицензии

Шрифт Onest распространяется по SIL Open Font License 1.1 (`assets/fonts/ONEST-LICENSE.txt`), иконки —
Lucide (ISC), знаки WhatsApp, Instagram и Telegram — SVG Logos (CC0, `assets/icons/icons-credits.json`),
дизайн-система — taste-skill (файлы кита в `assets/`).
