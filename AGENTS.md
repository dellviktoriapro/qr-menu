# QR-меню и приложение для кафе (Вьетнам, Фантьет / Муйне) — полное описание проекта

> Актуальные маршруты, роли, серверный поток и состояние кухни описаны в `_src/staff-platform/ARCHITECTURE.md` (10.11.2026). Публичный `/demo/` выведен из работы и перенаправляет на `/app/`; исторические разделы ниже сохраняют контекст разработки.


Этот файл — полная передача проекта: что это, как устроено, как собирать, что уже решено с заказчиком, что в работе и что запланировано. Читать целиком перед любой правкой. Короткая версия того же для Claude Code — `CLAUDE.md` (держать оба файла в согласии).

Проект Марго: многоязычные QR-меню для кафе (продаём вьетнамским владельцам) и приложение для персонала (официант / кухня / владелец), которое принимает заказы из меню.
Сайт: https://dellviktoriapro.github.io/qr-menu/ (GitHub Pages, ветка `main`, корень репозитория). Репозиторий: `dellviktoriapro/qr-menu`.

---

## 1. Как работать с Марго

- Общение **на русском**, коротко и по делу. Без лишнего оптимизма: честно говорить, что работает, а что нет и почему.
- Она **не программист**. Всё, что можно сделать самому (сборка, коммит, пуш, проверка в браузере), делать самому. Не просить её скачивать, переименовывать или запускать что-то.
- Старые версии не хранить: после замены удалять устаревшие файлы из репозитория.
- После каждой правки: пересобрать, проверить в браузере (телефон 390px и компьютер; у приложения — светлая и тёмная тема), закоммитить и запушить. Сайт обновляется через 1–2 минуты после пуша.
- Она часто присылает правки по одной фразе посреди работы — учитывать все, ничего не терять.
- **По дизайну:** Марго очень требовательна к виду («должно быть круто, стильно, современно»). Перед крупной переделкой дизайна показывать макет/варианты (отдельной HTML-страницей), а не переделывать вслепую. Пергамент/гравюры для Sun&Sea она **отвергла** (см. §8).

## 2. Окружение (Windows-ПК Марго)

- Папка проекта: `D:\Users\Николай\Desktop\Меню\qr-menu` (git-клон). Рядом в `Меню\` лежат материалы, которые не в репозитории (промпты, папка для фото Sun&Sea).
- Git 2.55, GitHub CLI (`C:\Program Files\GitHub CLI\gh.exe`), вход в gh как `dellviktoriapro` (git использует gh как помощник учётных данных). Автор коммитов в репо: `dellviktoriapro <343526711+dellviktoriapro@users.noreply.github.com>`.
- Python 3.13 + Pillow (+ numpy, pymupdf): `%LOCALAPPDATA%\Programs\Python\Python313\python.exe`. Команда `python` без пути может открыть заглушку Microsoft Store — использовать полный путь.
- **Запускать сборку с `PYTHONUTF8=1`** (в путях и данных кириллица/вьетнамский): `PYTHONUTF8=1 python _src/build_all.py` из корня репозитория.
- **Node/Playwright не установлены.** Тесты `_src/demo/tests_*.js` написаны под Playwright, но сейчас не запускаются. Проверка в браузере делалась так: `python -m http.server 8765` из корня репо → открыть `http://localhost:8765/<папка>/`.
- Особенность сборки: `lam-tong/index.html` пересобирается с другим порядком фото при каждом запуске (недетерминированно). Если Lam Tong не трогали — после сборки делать `git checkout lam-tong/index.html`, чтобы не коммитить шум.

## 3. Структура репозитория

```
index.html              список ссылок (Chez Oanh, Sun&Sea, Lam Tong, Demo, Presentation)
chez-oanh/index.html    меню Café Chez Oanh (текст ~260 КБ) + ph1.js…ph5.js (фото кусками)
sun-sea/index.html      меню Sun&Sea Restaurant (Муйне) + ph1.js…ph4.js
demo/index.html         приложение персонала (один файл)
lam-tong/index.html     меню Lam Tong (старое, один файл, фото внутри)
presentation.pdf        презентация для владельцев кафе (на вьетнамском)
_src/                   исходники и сборка — править ТОЛЬКО здесь, потом build_all.py
  build_all.py          собирает всё в корень репозитория
  ops/tpl.html          шаблон приложения персонала (UI по-вьетнамски, все стили и логика)
  demo/mk.py, build.py  русские строки + автоязык; вставка иконок и меню для стоп-листа
  demo/ph.json          иконки блюд для приложения
  demo/tests_*.js       Playwright-тесты (сейчас не запускаются, см. §2)
  chez/                 меню Chez Oanh: data.py, tpl.html (ОБЩИЙ ДВИЖОК МЕНЮ), build_web.py, build.py, ph/, amb/, gen.txt
  sunsea/               меню Sun&Sea: data.py, build_web.py, ph/ (вырезки фото), src/ (их страницы меню p7…p26.jpg), amb/ (шапка, уголки, гравюры)
  lam-tong/             data.py, tpl.html, build.py
  tables-qr/            QR-таблички для столов: mk.py + pdf.js
```
Собранные файлы (`demo/index.html`, `chez-oanh/*`, `sun-sea/*`, `lam-tong/index.html`) руками не править.

## 4. Сборка

`PYTHONUTF8=1 python _src/build_all.py` — собирает: приложение → Chez Oanh → Sun&Sea → Lam Tong.

- **Приложение:** `_src/ops/tpl.html` — основа. `_src/demo/mk.py` накладывает русские строки и автоязык (RU/VI по языку телефона или `#ru` / `#vi` в адресе). `_src/demo/build.py` подставляет `__PH__` (иконки), `__CO__` (меню Chez Oanh для стоп-листа) и `__SS__` (меню Sun&Sea для стоп-листа). Каждая замена в mk.py проверяется `assert`: если шаблон изменился и строка не нашлась, сборка упадёт — поправить mk.py.
- **Меню Chez Oanh:** данные `_src/chez/data.py` (23 раздела, 296 позиций, 5 языков: en, vi, ru, ko, zh). Шаблон `_src/chez/tpl.html`. `build_web.py` пишет текстовую страницу и фото в WebP кусками по ~650 КБ (`ph1.js`…). Куски грузятся по очереди после текста через `__ph({...})`; до загрузки у картинок прозрачная заглушка. Иначе (всё в одном файле, 5 МБ) страница грузилась 44 секунды. `build.py` — однофайловая версия для артефакта на claude.ai.
- **Меню Sun&Sea:** `_src/sunsea/build_web.py` берёт **тот же движок `_src/chez/tpl.html`**, перекрашивает CSS, подменяет тексты кафе, ключи хранилища и канал в приложение, затем вставляет свои данные и фото. Каждая замена проверяется `assert` — если поменять движок, может упасть сборка Sun&Sea; тогда поправить замену в `sunsea/build_web.py`.
- **Lam Tong:** `_src/lam-tong/` (data.py, tpl.html, build.py) — старое меню, не на общем движке.
- **QR-таблички:** `_src/tables-qr/mk.py` + `pdf.js`. A4, 4 таблички на лист, ссылка `chez-oanh/?t=N`, столы 1–12 (реальное число столов не уточнено). Для Sun&Sea табличек ещё нет (адрес будет `sun-sea/?t=N`).

### Формат данных меню (`data.py`)
- Раздел: `sec(id, name, items, note=None, group='food'|'drinks')`, `name` = `L(en, vi, ru, ko, zh)`.
- Позиция Chez Oanh: `(en, vi, ru, ko, zh, price, photo)`. Позиция Sun&Sea: то же + 8-й элемент `extra` (dict).
- `price`: число (донги) | `None` (= «уточняйте у официанта», без кнопки «+») | список вариантов `[(label, price), …]` (label — `'S'`/`'B'` или `L(...)`).
- `photo`: ключ файла `ph/<ключ>.jpg` (нет файла → позиция без фото, идёт списком).
- `extra` (поддерживает движок, используется в Sun&Sea): `n` — номер в их меню, `d` — описание `L(...)`, `tg` — пометки (`special`, `best`, `must`, `signature`, `day`, `premium`, `preorder`, `hot`, `veg`), `nt` — пометка к цене `L(...)` (например «за штуку»).
- Ключ блюда в корзине/стоп-листе: `раздел|номер` (корзина: `раздел|номер|вариант`).

## 5. Меню гостя (общий движок, Chez Oanh и Sun&Sea)

- **Язык:** при первом входе экран выбора языка (RU, EN, VI, KO, ZH), потом кнопка языка. Цены в донгах + пересчёт в валюту языка (курс вручную в `RATES`, дата `RATE_DATE`).
- **Стол:** номер берётся **только из QR на столе**: `?t=5`, хранится 5 часов. Без номера (общая ссылка) «Заказать» сначала просит выбрать стол 1–12 (`NT`). Режима «Показать официанту» больше нет.
- **Компоновка (v2):** компактная шапка (у Chez Oanh — лев; название, «Стол N», ссылка «О кафе»). Под ней **закреплённая полоса**: поиск + «Еда / Напитки» + круглые разделы (подсвечивается текущий; плавающая кнопка языка прячется, пока полоса прилипла; **колесо мыши над строкой разделов прокручивает её вбок**). Блюда с фото — плитки (2 в ряд на телефоне, 3 на планшете), без фото и добавки — списком под плитками. Адрес, часы, Wi‑Fi, преимущества — в блоке «О кафе» внизу.
- **Карточка блюда:** нажатие на плитку/строку открывает шторку: большое фото (нажатие — на весь экран), название, оригинал, описание, пометки, варианты с ценой и кнопкой.
- **«В корзину»:** фото летит в нижнюю капсулу, капсула подпрыгивает, вибрация (учитывается prefers-reduced-motion). Пожелания: «без сахара», «без льда», «не остро»…
- **Капсула внизу** (одна вместо трёх полос): кружки гостей / число позиций, сумма, «Заказать» (после заказа — «Счёт»). Нажатие открывает **шторку стола**: живой статус, гости («+ Гость»), «Попросить счёт», «Оплатить по QR», «Чаевые».
- **Заказ:** «Заказать» отправляет в приложение. Гость видит «Заказ отправлен», корзина очищается, можно дозаказать.
- **Раздельные чеки:** при первом блюде вопрос «Счёт общий или раздельный?». Раздельный → гость называет чек («Анна»), сразу спрашивается «Кто ещё платит отдельно?». Блюда идут в активный чек. Заказ уходит по одному на чек (поле `check`). Если выбрали общий — в корзине кнопка «Разделить счёт». Очистка корзины — окно «Отмена / Да, очистить». Разные телефоны за одним столом ведут свои чеки независимо (без сервера общего списка нет).
- **Счёт и оплата:** «Попросить счёт» (наличные / карта, можно выбрать чек) и «Оплатить по QR-коду» (сумма + **статичный QR владельца**, загруженный в приложении; «Я оплатил(а)» шлёт официанту «гость отметил перевод — проверьте»). Банк и касса не подключаются — перевод на личную карту.
- **Чаевые:** блок внизу меню + кнопка в окнах оплаты. Показывает QR официанта, который принял заказ стола (иначе — «чаевые можно оставить после того, как официант примет заказ» / «официант не добавил QR — наличными»).
- **Живой статус:** приложение публикует заказы открытых счетов по столам. Меню показывает «Ваш заказ #N» с шагами Отправлен → Принят → Готовится → Несём → Подано и подписью («Minh несёт заказ к столу»), в капсуле — текущий статус. Только заказы текущего визита (`*_guest.ord0`). Обновление по событию storage и раз в 3 с.
- **Стоп-лист:** блюда из стоп-листа приглушены с пометкой «Закончилось», без «+»; если уже в корзине — удаляются с уведомлением (проверка раз в 10 с и по storage).
- **Отзывы:** после «Я оплатил(а)» или когда официант закрыл стол — окно «Спасибо, что были у нас!» с кнопками на Google Карты и Tripadvisor (ссылки вводит владелец). Один раз за визит, без ссылок не показывается. Закрытие стола завершает сессию гостя (чеки, кнопки счёта).

### Мост меню ↔ приложение (только демо!)
Сейчас всё через `localStorage` + `BroadcastChannel` — **работает только в одном браузере** (для показа владельцу). Для реальной работы нужен сервер (§10).
- Меню → приложение: `co_inbox` (Chez Oanh) / `ss_inbox` (Sun&Sea) — массив сообщений `{id, table, lang, at, type:"order"|"bill", items[{key,q,vi,ru,en,p,st}], wishes, check, pay, paid}`.
- Приложение → меню: `co_pub` / `ss_pub` — `{pay: QR владельца, w: {id:{n,qr}} официанты и их QR чаевых, t: {стол: официант}, stop: [ключи], rev: {g, ta}, closed: {стол: время закрытия}, ord: {стол: [{no, st, w, at, ck}]}}`.
- Ключи сессии гостя: Chez Oanh `co_cart, co_wish, co_ck, co_guest, co_tbl, co_lang, co_cur`; Sun&Sea — те же с префиксом `ss_`.

## 6. Приложение персонала (`demo/`)

- **Заведения:** кнопка с домиком рядом с названием → Café Chez Oanh или Sun&Sea Restaurant. Владелец «входит» в своё и видит только его: заказы, счета, сотрудников (у Sun&Sea свои имена: Tuấn, Hoa, Long, Bảo, Hải, Vy), код подключения (`CO-7F3K` / `SS-4M2Q`), стоп-лист по своему меню, QR оплаты, отзывы, аналитику. Настройки — объект `CAFES` в `ops/tpl.html` (`sfx` хранилища, `inbox`/`pub` канал, `mk` префикс ключей меню, блюда для устных заказов `MENU_CO` / `MENU_SS`, меню стоп-листа `CO` / `SSD` → `CMENU`). Выбор в `ops_cafe`, переключение перезагружает приложение. Данные: `co_ops_demo_v2` (Chez Oanh) и `co_ops_demo_v2_ss` (Sun&Sea).
- **Роли:** Официант, Кухня («Повар / бар»), Владелец (и управляющий), Новый сотрудник. «Все экраны» — официант и кухня рядом (видна у владельца, на телефоне тоже). Окна «Гость» нет — гость заказывает через меню.
- **Поток:** QR-заказ → уведомление официантам → официант принимает, уточняет, правит, комментирует → «Отдать в работу» → кухня/бар отмечают блюда → «Готово» → уведомление официанту (с эскалацией на всех, настраивает владелец); на экране кухни подтверждение «Официант X получил уведомление».
- **Счёт на стол:** все заказы и дозаказы стола — один счёт, дозаказы помечены. «Вынес» ≠ оплачено: вынесенный заказ остаётся в открытом счёте. Закрывает только официант после оплаты («Оплачено · закрыть стол», подтверждение повторным нажатием).
- **Как оплатили:** при закрытии — три крупные кнопки с иконками (Наличные / Карта / Перевод по QR), выбранная залита медью; при раздельных чеках строка на каждый чек; подставляется из просьбы гостя; без отметки стол не закрывается (блок краснеет и встряхивается). Хранится в `bill.pays` / `bill.pay` (или `mix`).
- **Вкладки официанта:** Новые · Мои · Готово · Вынесено (счёт открыт) · Завершённые (оплачено, «Оплачено · способ») · Столы (в конце, по просьбе Марго).
- **Столы:** «Карта зала / Список». Зал — столы 1–8, терраса — 9–12 (+ выше 12, если есть счета). Состояния: свободен (пунктир), новый заказ (серебро, пульс), готовится (сталь), готово (медь, свечение), просит счёт (красный, пульс), **занят** (всё вынесено). Нажатие: открытый счёт → счёт; свободный → устный заказ на этот стол. Расстановка условная — заменить по плану кафе.
- **«+ Устный заказ»:** круглая плавающая кнопка внизу справа у официанта.
- **Свайп:** смахнуть карточку вправо = её главная кнопка (Принять / Отдать в работу / Вынес).
- **Дозаказ** идёт сначала официанту этого стола; через 40 с (`REORDER_MS`) или если он не на смене — всем.
- **Просьба о счёте:** уведомление официанту стола (или всем), красная плашка, пульсирующий стол.
- **Подключение сотрудников:** сотрудник сканирует QR кафе → имя и телефон → заявка владельцу → владелец подтверждает и выбирает роль; может менять роль, блокировать, удалять (история сохраняется), перевыпускать код. Журнал действий. **PIN-вход не нужен** — решение Марго.
- **QR оплаты и чаевых:** владелец загружает статичный QR своей карты во вкладке «Сотрудники» (пока нет — красная плашка). Официант — свой QR для чаевых при подключении или кнопкой «QR для чаевых» (пока нет — кнопка медная и пульсирует). Фото ужимается до 640px JPEG.
- **Стоп-лист:** повар (Кухня → «Стоп-лист») и управляющий/владелец (Владелец → «Стоп-лист»): «Закончилось» / «Вернуть» по всему меню своего заведения, поиск по названию.
- **Отзывы:** владелец во вкладке «Сотрудники» вводит ссылки на Google Карты и Tripadvisor (только https://).
- **Аналитика владельца:** выручка, чеки, средний чек, время принятия, время готовки, официанты, топ блюд, языки гостей, способы оплаты, выручка по часам и по дням. Периоды: Сегодня / Вчера / 7 / 30 / 90 дней / свой (до 180 дней), сравнение с прошлым периодом (▲▼%), «Скачать для Excel» (CSV, «;», UTF-8 BOM). Дни — по времени Вьетнама (UTC+7). В демо прошлые дни — детерминированная примерная история (`genDay`); с сервером заменится запросами.
- «Сбросить» в демо обнуляет заказы, но сохраняет QR оплаты, ссылки на отзывы и QR чаевых; очищает и сессию меню своего заведения.

### Дизайн приложения
- Темы — атрибут `body[data-skin]`. **`data-theme` не использовать** — конфликтует с просмотрщиком артефактов claude.ai.
- **Тёмная** (графит + медь): фон `#1b1b1e`, карточки `#29292d`, медь `#e77a43`, градиент `#f7ad78 → #e77a43 → #b9512a`, серебро `#b8bbc1`.
- **Светлая — Japandi:** ivory `#EDE6DB`, stone beige `#D6CCBD`, warm taupe `#AFA091`, sage `#7F8A74`, natural wood `#B88B60`, deep brown `#4B3E33`, soft charcoal `#2D2D2D`, терракота `#b8683f`, олива `#6e7350`.
- **Без зелёных кнопок.** Главные действия — перелив и подсветка (`.btn.green` на самом деле медный).
- Статусы: новый — серебро, принят — латунь/дерево, готовится — сталь/шалфей, готово — медь/терракота, опоздание — красный.
- **Цвет стола** `--t1…--t8` (стол N → `--t((N-1)%8+1)`), один на всех экранах. Тёмная: медь, стальной голубой, латунь, бирюза, роза, сливовый, зелёный, персиковый (утверждено Марго). Светлая — только цвета Japandi, соседние номера не похожи.
- **Карточка заказа (v2):** слева блок в цвете стола (крупный номер, таймер м:сс, красный при опоздании), справа строка состояния, блюда, сумма, одна главная кнопка, мелкая строка «язык · №, итого по столу, сколько прошло».
- Шапка официанта: строка «Я · QR для чаевых · смена» на фоне, вкладки статусов — на светлой плашке. На телефоне (≤760px) тема, язык, звук, демо-кнопки — под кнопкой ☰.
- Кухня: строки блюд под палец с кружком-галочкой, «Готово» на всю ширину; телефон — одна колонка, планшет — сетка (minmax 270px). Опоздание >15 мин — красная рамка и таймер.

## 7. Меню Café Chez Oanh (готово)

- Дизайн «сафари-лаунж ночью»: тёмный тёплый фон, золото/янтарь (`--amber #e39a3b`), Cormorant Garamond + Montserrat, шапка со львом (кадр по морде; на компьютере вписан по высоте, края растворяются). Кнопки с переливом.
- Адрес 246/8 Nguyễn Đình Chiểu, Hàm Tiến; 7:00–22:00; тел. 0252 374 3848; Wi‑Fi CAFE CHEZ OANH / marina12345.
- Идея на будущее: такая же компьютерная версия (левая колонка разделов, широкая сетка), как у Sun&Sea.

## 8. Меню Sun&Sea Restaurant, Муйне — В РАБОТЕ

### Что есть
- `_src/sunsea/data.py`: 25 разделов, 179 позиций, всё из их печатного меню (страницы присланы 22.10.2026): от шефа, пироги, пицца, салаты, тунец/марлин, роллы и фо, супы и карри, лапша, рис, креветки, кальмары, устрицы и мидии, курица, мясо/бургеры, паста и ризотто, овощи, гарниры; кофе, соки, фруктовый чай, смузи, йогуртовые шейки, пиво, безалкогольные, сувенирный алкоголь (18+). ru/en/vi из их меню, ko/zh — наш перевод. Номера блюд, описания, пометки, «за штуку», предзаказ, «цену уточняйте» сохранены.
- Сайт: https://dellviktoriapro.github.io/qr-menu/sun-sea/ — весь функционал общего движка, свой канал в заведение Sun&Sea приложения.
- Текущий вид (23.10.2026, утверждённый макет): светлый прибрежный стиль, фон `#f6f3eb`, лесной зелёный `#26401c`, спокойный терракотовый акцент. Панорамная сгенерированная морская шапка `amb/hero.webp`, живой текстовый логотип, плавный переход в страницу. Отдельный слой оформления `_src/sunsea/skin.css`; Chez Oanh не меняется. Телефон: 2 блюда в ряд и компактные закреплённые категории; планшет/ПК: 3. На ПК под шапкой горизонтальная навигация и слева разделы с иконками (`skin.js`). Тарелки без рамок и масок, фоновый декор — едва заметные тени пальм.
- Подключены 4 сгенерированных фото с прозрачностью: `ph/fish_beer.png`, `fish_lemon.png`, `smoked_mash.png`, `fish_corn.png`. Сборщик сохраняет RGBA в WebP и подхватывает PNG/WebP по ключу блюда автоматически. Старые JPG-вырезки пока остаются исходными материалами для ещё не заменённых блюд, но не отображаются. Остальные позиции доступны текстовым списком с прежними ценами и заказом. Все новые фото помечены через GEN: в карточке указано, что это иллюстрация по описанию, подача может отличаться. Исходники страниц — `_src/sunsea/src/`.

### Обратная связь Марго (важно)
- Вырезки фото **не годятся**: «обрезано криво, разного размера, на фото фон из старого меню». Нужно, чтобы **тарелка лежала на фоне как 3D-объект — без фона, без краёв, без обрезки**.
- Пергамент и гравюры **не нравятся** («такой фон не пойдёт»). Хочет **круто, стильно, современно**; фон **не однотонный, с элементами** (цветы, корабли, здания, как в их меню), но **со вкусом, не аляписто, не режет глаз**.
- **Шапка должна быть красивой и длинной**, плавно переходить в меню, не обрезаться прямоугольником.
- Квадратные карточки с блюдами ей тоже не понравились в первой версии («сделай как у них, не в квадратиках»).
- Зелёный должен быть как у них — тёмный, приглушённый (не яркий/насыщенный).
- На компьютере не должно быть пустых полей по краям — нужна отдельная компьютерная компоновка (сделана, но в старом стиле).

### Что сделано для следующего шага
- **Промпты для ChatGPT** на все изображения: `Меню\Sun&Sea — промпты для GPT.md` (и копия `.txt`), а также страница с кнопками «Копировать»: https://claude.ai/artifact/TLAY5yZQRiRDUKsDNGAQ2W . 215 промптов: настройка стиля, шапка для компьютера `cover_wide.png` и телефона `cover_phone.png`, фон `bg_pattern.png` (бесшовный узор тон в тон) и `bg_glow.png`, декор по краям `deco_left.png` / `deco_right.png`, логотип `logo.png`, уголки, разделитель, 25 иконок разделов `emb_<раздел>.png`, все 179 позиций `<ключ фото>.png` (ключ = 7-й элемент позиции в data.py; у позиций без ключа — `<раздел>_<номер>.png`). Все тарелки — на прозрачном фоне, вид 40°, одинаковый масштаб, мягкая тень. Палитра: песок `#F4E3BF`, лесной зелёный `#26401C`, золото `#C9A24A`, коралл `#D9654B`. Генератор промптов был временным скриптом; при изменении меню переписать промпты по тому же образцу.
- Марго будет генерировать сама в ChatGPT и класть файлы в **`D:\Users\Николай\Desktop\Меню\sunsea_photos`** с именами из промптов.
- Варианты стиля (не выбран): https://claude.ai/artifact/34EtNjeo9VrjFpPNnSmvVA — A «Ночное море» (тёмно-синий + золото, из их логотипа), B «Светлый курорт» (тёплый белый, их зелёный, коралл; редакционный), C «Тропики» (изумруд + лайм, крупный гротеск). Промпты фона/шапки написаны под светлую песочную палитру; если выберут A или C — переписать промпты фона/шапки под выбранную палитру.
- Их логотипы (в чате): тёмно-синяя табличка с золотым «Sun&Sea RESTAURANT», закат над морем, пальмы; и зелёный рукописный «Sun&Sea — Mui Ne» с волной (на страницах меню).

### Что делать дальше по Sun&Sea
1. Генерировать следующие блюда партиями по их реальному описанию, сохранять в `_src/sunsea/ph/<ключ>.png` с настоящей прозрачностью, целой тарелкой, одинаковым ракурсом и светом. При замене удалять соответствующий устаревший JPG. Сборка автоматически включит новое фото; цены, номера, состав и ключи заказов не менять.
2. Новое оформление уже реализовано в `skin.css`, морская шапка — `amb/hero.webp`. Не возвращать пергамент, ленты, гравюры, квадратные фото и насыщенные цветочные рамки. Шапку и блюда проверять на телефоне 390px и на компьютере.
3. Утверждённый визуальный макет и первые три фото реализованы. Следующие крупные изменения дизайна также сначала показывать образцом.
4. Удалять старые JPG только по мере замены; прежний декор `band.jpg`, `c_*`, `e_*` удалён после перехода на новую шапку.

### Нужно получить от Марго / заведения
- Адрес, часы работы, телефон, Wi‑Fi, ссылки Google Карты и Tripadvisor (в меню их нет; сейчас в «О ресторане» только «Mũi Né» и «цены в донгах»).
- Файлами (не картинками в чате) последние страницы меню — нужны были для вырезок; после генерации в GPT уже не критично.
- Уточнить у владельца (найдено в их меню): «Филе рыбы в тамариндовом соусе» напечатано дважды с разными фото (оставлена одна позиция); №15 «в листьях лотоса», но в составе «листья бетеля» (написали «бетеля», Bò lá lốt); у №57 «Цезарь» вьетнамское название скопировано с №59 (поставили «Sa lát Caesar gà»); номера 96 и 97 повторяются (марлин и ризотто) — оставлено как есть.
- Число столов и план зала (для карты зала и QR-табличек).

## 9. Lam Tong
Старое меню в `lam-tong/`, своя сборка, не на общем движке, без заказов. Не трогали давно.

## 10. Следующий этап (продакшен)
1. Сервер и база: Supabase (Postgres + Realtime + Auth). Таблицы: cafes, staff, tables, bills, orders, order_items, events, menus/dishes, stop_list. Политики RLS по `cafe_id` — каждое заведение видит только своё (как «заведения» в демо).
2. Меню пишет заказ и просьбу о счёте в базу; приложение подписывается через Realtime. Заменить localStorage-мост (`*_inbox`, `*_pub`).
3. Вход сотрудников: заявка по QR кафе (как в демо) + подтверждение телефона (OTP по SMS или Zalo).
4. Уведомления: Web Push (Android — да; iPhone — только если приложение установлено на главный экран) + Zalo OA-бот — основной надёжный канал во Вьетнаме.
5. Несколько кафе: своё меню, сотрудники, QR-коды, стоп-лист, аналитика у каждого; владелец привязан к своему заведению.
6. Хостинг: GitHub Pages или Vercel/Netlify, свой домен.
7. Аналитика за периоды — по сохранённым заказам; выгрузка в Excel. Бесплатного тарифа Supabase хватит на одно кафе надолго.

## 11. Идеи, предложенные, но не сделанные
- PWA (иконка на главном экране, нужно и для уведомлений на iPhone).
- Метки «Хит / Вег / Острое» с фильтром в Chez Oanh (в Sun&Sea пометки уже есть).
- Итог смены одной картинкой для отправки в Zalo.
- Компьютерная версия меню Chez Oanh.

## 12. Прочее
- Презентация для владельцев (`presentation.pdf` + Slides-артефакт на claude.ai): на последнем слайде заглушки `[số điện thoại]`, `[Tên của bạn]`, `[email]` — ждут контакты Марго.
- Демо и меню публиковались и как артефакты на claude.ai (не везде открываются; основной адрес — GitHub Pages).
- В папке `Меню\` лежит `B24U-презентация.pdf` — не относится к этому проекту.

### Sun&Sea — загрузка и уточнение макета (23.10.2026)
- Первый перенос отличался от утверждённого макета; исправлены шапка, верхняя навигация, иконки разделов, отступы и порядок первого ряда. Все блюда и цены сохранены, порядок отображения не меняет ID заказа.
- Фото больше не передаются общим base64-пакетом `ph1.js`. Сборщик пишет отдельные WebP: 480px quality 76 для меню (lazy), 960px quality 82 только по открытию блюда/фото. Прозрачность сохранена; имена включают хеш содержимого.
- Отдельные `hero.webp` (до 1600px) и `hero-mobile.webp` (до 960px); мобильная композиция хранится в `amb/hero-mobile.webp`, тени пальм — небольшой `amb/palm-shadow.svg`.
- Google Fonts CSS подключается без блокировки первого отображения; системные шрифты остаются запасным вариантом.
- Страница + мобильная шапка + все 4 миниатюры: около 485 КБ до HTTP-сжатия (прежняя страница с 3 фото: 1,31 МБ). Это вес файлов, не измеренное время загрузки на устройстве пользователя.

### Sun&Sea — правки 23.10.2026, следующая партия
- По просьбе Марго категории теперь только в боковой панели на ПК >=1100px, только сверху на телефоне/планшете. Удалён дублирующий coastNav. Ссылка «Информация о ресторане» после «Напитки» в единственной навигации.
- Декор: видимые листья справа сверху (palm-shadow.svg) и волны слева снизу (waves.svg), оба лёгкие SVG, pointer-events:none. У body::before сброшены старые inset/overlay из общего шаблона.
- Удалены скрытые medals с eager img, которые загружали фото всех разделов. IntersectionObserver с rootMargin220px активирует data-menu-src только рядом с экраном; большой960px остаётся по открытию блюда. Мобильная шапка уменьшена до640px quality72.
- Добавлены сгенерированные RGBA mimosa.png, marlin_soup.png, pz_margherita.png; smoked_mash.png заменён подачей запеканки в сковороде по присланному постеру. Всего7 изображений блюд. У заменённых mimosa/marlin_soup удалены JPG. Изображения являются иллюстрациями, не реальной съёмкой кухни.
- Повторно сверены179 цен и вариантов по присланным страницам: совпадают. Неоднозначности оригинала: две подачи тамариндовой рыбы, бетель/лотос, подпись Цезаря, повторные96/97. Не добавлять дубли блюд по повторным номерам.

### Sun&Sea — читаемость и навигация, правки Марго 23.10.2026
- Номера блюд скрыты в гостевом меню (текстовые строки и фото); исходные номера в data.py сохранены для сверки, ID заказа не менялись.
- skin.js содержит25 различных SVG для25 разделов; больше нет общей рыбы у креветок/кальмаров/устриц и общей иконки мяса у курицы.
- Боковая панель расширена до244px, поиск12px с box-sizing:border-box/min-width:0, названия разделов13px; текст поиска помещается.
- Названия блюд28px на ПК/23px у фото на телефоне, описания14px, основная цена30px/24px, рублёвая14px/13px, показана и на телефоне.
- Устранено растягивание .tile .txt и margin-top:auto у цены: цена следует за описанием с небольшим отступом. Фото-контейнеры компактнее.
- Для каждого раздела светлая тематическая полоса sage/sand/sea с крупной иконкой, границей и заметным отступом от предыдущего раздела. Без тяжёлых новых растровых фонов.

### Sun&Sea — уточнение оформления 23.10.2026
- Марго отвергла новый набор25 нарисованных иконок и цветные полосы разделов. Восстановлен исходный тонкий набор coastIcon из0a59830. Не заменять его заново без отдельного согласованного образца.
- Заголовки разделов без заливок и крупных значков: тонкая нейтральная линия и отступ.
- Карточки с фото выровнены по4 общим строкам CSS subgrid: фото, название, описание, цена. Пустой слот описания допустим, состав не придумывать. Размеры рассчитываются по текущему ряду и языку; на телефоне2 карточки, на ПК3.

- Микроанимации кнопок окна заказа (#sheet): hover160ms только мышь/трекпад, press scale.97, фокус с обводкой; prefers-reduced-motion убирает движение. Выбор нового основного шрифта и рукописных подписей пока на стадии образцов, не применять до выбора Марго.

- Марго выбрала вариант Б: Lora для заголовков, названий блюд и основных цен. Manrope для служебного текста, Cormorant сохранён в логотипе. Caveat32px/29px и лёгкий наклон для коротких подписей пирогов/пиццы рядом с названием раздела. Условия предзаказа не делать рукописными. Одобрена лёгкая морская рябь sea-ripple.svg в спокойном фоне, без заливок разделов.

- Уточнение Марго: разделительная линия под названием раздела (border-bottom), не над ним. Валюта в верхнем правом углу боковой панели, рядом с Еда/Напитки; поиск ниже. Спорные повторяющиеся иконки нужно заменить профессиональными, сохранив хорошие первые; образец Hugeicons + кальмар Streamline показан для выбора, пока не применён.

- Марго одобрила8 иконок из образца Hugeicons: лапша, рис, креветки, раковина, курица, мясо, паста, картофель. Установлены через COAST_REPLACEMENTS. Кальмар Streamline отклонён, не применять; новый вариант ещё выбирается. Первые подходящие иконки не менять. Лицензия в ICON_LICENSES.md.

- Марго просит самостоятельно отсеивать средние и явно слабые варианты: не выносить такие варианты на выбор. Для кальмара выбран естественный контур OpenMoji, с вытянутым телом, боковыми плавниками и длинными щупальцами; диагональный поворот помогает прочтению в22px. Не использовать геометрические «ракеты». Всего9 адресных замен, остальные первые иконки сохранены. Кальмар CC BY-SA4.0 с атрибуцией и отдельным squid.svg.

- Марго выбрала Б для оформления заголовков и корзины: нейтральный рельеф тон в тон, без цветных полос. Дополнительно явно попросила светлые тематические рисунки как тени возле названий. Реализованы section-shadow (approved coastIcon,88px/60px,opacity.085/.065,aria-hidden,pointer-events:none), запас справа под рисунок. Корзина: нейтральная верхняя полоса и отдельный тональный блок итога. Линия под заголовком сохранена, сверху жёсткой линии нет.


### Sun&Sea — unique category artwork and quiet scrolling scenery (2026-10-23)
- All 25 categories have distinct artwork, shared by sidebar and header shadows. Rolls use sushi-03; soups retain the steaming bowl. Nine further Hugeicons replace repeated leaves, cups and bottles; approved earlier icons remain.
- Scenery is anchored to every third rendered section: palm, caravel, flower, lighthouse. Absolute decoration scrolls with content; no fixed palm or scroll listener. Opacity .035–.045 and aria-hidden / pointer-events:none.
- Cart header has a faint serving cloche; split checks have separate rounded blocks in three neutral shades. Guest avatar palette is neutral too. Order logic, IDs, prices and translations unchanged.
- Sources only _src/sunsea; asset attribution in ICON_LICENSES.md. Local browser checks cover 25 unique SVGs, 179 dishes, mobile/desktop widths, languages, order submission, cart motion and three split-check shades.


### Sun&Sea image production and consistent dish layout — 23 Oct 2026
- User authorized ALL 113 remaining food images, based strictly on original menu pictures. Onion: omit or use tidy closed rings; never long worm-like slivers. Original pages available in D:/Users/Николай/Downloads/photo_53888141286605534*_y.jpg. Printed raw ingredient props must not become part of a plated dish.
- First verified batch adds fish_tamarind, prawns_beer, sq_fried, sq_steam (11 photos total). Corresponding obsolete JPG crops removed; menu IDs/prices unchanged. Remaining generated candidates staged in the chat workspace work/generated-food, manifest.jsonl and food-generation-jobs.json; not all published yet.
- User raised generation-limit cost. Stopped the single-image queue; no further generations until choosing individual quality vs testing two dishes per sheet. 28 new single assets plus first six generated before stop, with corrected meat/cabbage pies and onion-free garlic/sweet-sour squid replacements.
- Unified photo/text dish font, title, main/sub prices, variant labels and add buttons. Text-only rows use a shared description/price subgrid, no invented descriptions. Menu-only badges/original-language labels hidden consistently; detail sheet keeps them. Explicit inner tile minmax(0,1fr) and title wrapping prevent long seafood name overflowing 320px.
- Optional SUNSEA_WEBP_CACHE caches by source content + size + quality. Warmed from byte-identical existing built assets, no image quality change; repeated build takes seconds. Cache lives outside repo in this chat work/webp-cache.
- Verified in Chromium at 320/390/768/1440; consistent Lora price fonts 23px mobile/28px desktop; text-row title/description/price align; 179 dishes/25 sections; local order submission and staff light/dark unaffected.


### Sun&Sea — strict grid and second photo batch
- User explicitly chose economical production: two dishes on one sheet. Trial Caesar + tuna avocado mango yields 991/992px per crop; good for 960px detail delivery. Split at transparent center seam without resizing or changing pixels. Remaining paired queue in chat work/food-pairs-pending.json, sheet manifest in work/food-sheets/manifest.jsonl. Generation runs only via built-in imagegen; no API fallback.
- Published source set now contains 41 photographs (34 new plus previous7): full chef, pies, pizzas, most salads, one tuna salad, squid. Original plating references recorded in _src/sunsea/image-provenance.json. Corrected raw ingredient props on meat/cabbage pies and removed onion pieces in garlic/sweet-sour squid.
- New user priority: every spacing/axis must follow a clear grid. Final CSS grid contract at end of skin.css: same 3 columns desktop>=1100 / 2 below for tiles AND text rows; shared column gaps32/24/16; section gaps48/32; consistent card padding24/20 and inner row gaps8. Header background bleeds into page gutter so h2 and item text align on exact same x axis. No fixed-height title hacks or invented descriptions.
- Chromium checks passed70 combinations: widths320/390/768/1099/1100/1440/1920 x5 languages x2 groups. Verified exact title axes, shared row tracks, column counts, section gaps, no horizontal overflow. Full functional test passes25sections/179items/41photos and cart/order/staff checks.
- Builder encodes independent images in a 4-worker pool, deterministic dict order and identical WebP settings; optional content cache maintained outside repo. Repeated builds byte-stable for existing assets.


### Sun&Sea — completion: all120 food images and verified grid
- Added all113 previously missing food illustrations, total120 PNG sources and240 responsive WebP assets. Every food item has a photo;59 drink records remain text. All179 menu records/prices unchanged. Paired generation selected by user; sheets split without resampling, transparent center seam selected to avoid neighboring fragments. Final corrections removed unwanted onion, detached skillet handle and wrong mussel dishware.
- Final source reference/pixel audit is _src/sunsea/image-provenance.json (113 new assets). Source pages remain in user's Downloads and original scans in _src/sunsea/src; obsolete JPG crops removed only after replacement.
- Final build:268KB HTML;120 photos;5967KB total thumbnails, loaded only near viewport; detail files only on tap. All240 WebP files have genuine alpha and correct max480/960px dimensions.
- Fresh tests with full120-photo menu passed:70 grid combinations (7 widths x5 languages xfood/drinks), identical photo/text price typography,25 sections179 positions, local QR order to correct venue/table, staff light/dark, five languages, currency, search, stop list, cart motion/reduced motion, split-check shades, no page JS errors.
- No remaining generation queue. Production prompt/report artifacts saved under this chat outputs; all project assets copied into repository. Root work/generated-food retains candidates/metadata outside repository for audit only.

### Sun&Sea — right-only supplied line art and stable fonts
- Client supplied two transparent PNG borders (23 Oct,15:12), now amb/coast-right.png and botanical-edge.png. Built lossless WebP; botanical border mirrored in CSS. Every section has faint right-only absolute artwork scrolling with document, no fixed background or left decoration. Old six background SVG assets removed. Unique category header icons retained.
- All four selected fonts bundled locally with OFL licenses, hashed WOFF2 subsets and seven Latin/Cyrillic preloads; no Google Fonts runtime dependency. Real font loading verified; layout coordinates stable after loading.
- Price controls align at top on desktop; mobile main price has its own row, converted price and add/quantity share second row, variant label third. Buttons align across the row including variant dishes.
- Fresh Chromium verification passed70 width/language/group grid combinations, all120 photos/179records, order/cart/stoplist/staff checks; no page errors. Supplied art checked visually at390/1440.
- Category shadow drawings now follow the heading text in a flex row (64px desktop/44px mobile), instead of being pinned to the far right. Verified70 responsive/language/group combinations after change.
- Restaurant information link is its own first navigation row, above food/drinks; currency remains to the right of food/drinks, search below. Verified exact row positions at390/1440 and70 grid combinations.

### Sun&Sea — brighter coastal design and all drink imagery (24 Oct 2026)
- User requested stronger warmth/art based on original golden printed menu. Background now #f4e9d1, neutral warm section headers #ecdfc3, right line art .31/.24 and title art .25. No texture/grunge or left-side decoration.
- Mobile sticky navigation has a compact scenic ribbon from existing hero-mobile, with a cream fade to protect text contrast. Restaurant information block has right-side ship/coast artwork on a warm cream background.
- All59 drinks now have transparent illustrations referenced to original menu pages3430/31/32/33/34/37. Built-in imagegen in two-item sheets per user's economical preference; mapping in drink-photos.json, provenance in drink-image-provenance.json. Source records and order IDs/prices unchanged; builder applies image keys to its copied DATA only.
- Brand/container review corrected sparkling water (green glass bottle, not plastic still water), mango-passion yogurt color and removed extra glasses on peach/guava rice drinks. Asset files in ph; old generated hashes removed on rebuild.
- Permanent URL only https://dellviktoriapro.github.io/qr-menu/sun-sea/ ; do not append ?v links. Previous query suffixes were cache-busting aliases, not separate sites. Production constant URL confirmed200 and opened in Chrome; publication was successful.
- User's unsubmitted three-item cart was cleared through Chrome UI with its confirmation. Prior sent-order status135000 remains intentionally untouched.
- Final verification:179 photos/179 records;358 alpha WebP files at480/960max;290KB HTML;7737KB thumbnails loaded near viewport only. Chromium functional/order tests pass,70 responsive/language/group grid combinations pass; mobile navigation and about artwork inspected visually.
- Further user refinement24Oct: background now visibly golden #f3d68f with warm tonal gradients, heading strips #edcd88; right line art .45/.35 and heading artwork .36. User explicitly asked twice for richer brightness closer to printed menu. No food photo filters.
- Chef section note shortened in all5languages to just the chef signature introduction. Per-dish smoked fish/shrimp pre-order/price notes preserved.
- Language button moved in builder from floating hero position into nav-info next to restaurant information, above food/drinks. Single original button/event handler retained, compact language code and globe; responsive tests320/390/768/1440 confirm no overlap and same row; all5language switches pass.70 menu grid combinations pass.

### IMPORTANT: Sun&Sea standalone sales mode, 24 October 2026
- User now sells ONLY the menu, without the staff app. Default service-mode.json mode=menu_only. Show the waiter replaces send order, with bilingual RU/current-language + VI summary. The cart is retained until explicit Clear. No table prompt, split-check onboarding, order statuses, bill requests, tips, payment acknowledgement or ss_inbox/BroadcastChannel sending.
- Keep QR payment as a standalone button in cart and footer. No QR is configured yet; honest unavailable text, no fake image, no automatic paid status. Future QR setup documented in _src/sunsea/RESTORE_ORDERING.md.
- USER EXPLICITLY REQUIRES RESTORING EVERYTHING LATER. Change service-mode.json mode to full and rebuild/publish. Full JS/CSS layer omitted; original shared engine untouched, legacy storage preserved separately. Baseline full-ordering commit dba133a2e8f1fc1db9616b9c91b5d6e9bbe563c7. Read RESTORE_ORDERING.md before restoring. Do not delete the full workflow.
- User asked about5guests scanning one table QR: explained that current carts are independent and common cart requires server/database; no server/common cart implementation authorized yet.
- Performance: prior two lossless background borders totaled1245KB and loaded immediately. Delivery-only640px q80 WebP versions total454KB, original PNG retained, filenames content-hashed. Border art activated only near viewport; mobile hero URL unified to avoid duplicate download; visible food photos prioritized. Layout/design and photo sources unchanged.
- Verified both branches: standalone manual summary/VI names, QR configured/unconfigured, no inbox writes, cart after reload, legacy full-mode cart untouched, five languages and four widths. Separate full-mode build passed the original end-to-end QR order to Sun&Sea table5 plus staff light/dark, statuses, split checks, QR and motion tests.70 grid combinations pass in standalone mode.


### Sun&Sea shared table cart — implementation awaiting public access approval, 25 Oct 2026
- User explicitly changed requirement: every guest scanning the same table QR sees one shared cart; separate named checks are optional. This supersedes the earlier independent-cart decision.
- `_src/sunsea/shared-cart.js` is injected only in menu_only mode and only activates with a valid `room` capability in the table QR. Root menu remains a private local selection. The full ordering engine and full-mode restoration stay unchanged.
- Backend source is `C:/Users/Николай/Documents/Codex/2026-10-23/new-chat/work/shared-cart`, a Sites Vinext Worker with D1. Site ID appgprj_6adca4daa9c08191ad3b1da3a32d99d7. Private deployment succeeded; source commit1403b8e203bc3c227d3eedfabf28f8d9f9964d16, version appgprj_6adca4daa9c08191ad3b1da3a32d99d7~appgver_2f23b20e42988191b18d42e5ec9c36e3. API https://sunsea-table-cart.promokod4u.chatgpt.site/api/cart.
- IMPORTANT: public access was rejected by automatic approval review, which requires explicit user approval to change Sites custom/owner-only audience to public. An async approval question is pending. Do not bypass the rejection. Do not publish activation or distribute table QR codes as working until user approves public server access and real production API/CORS checks pass.
- Table QR capabilities for provisional tables1–12 are in the chat outputs/sunsea-table-links.json. Their SHA256 hashes only are configured as secret TABLE_CAPABILITIES on the server; no service/database secrets in the frontend. These are table access links, not bank payment QR codes. Do not expose one table's link to another table in the menu.
- D1 holds one cart state per table capability. CAS revision updates avoid lost concurrent changes; operation UUIDs are deduplicated within recent512 operations. Every operation includes the visit UUID; stale-visit writes are rejected. Independent common/named checks contain quantities and wishes. Six hours without a mutation expires the visit; explicit End visit confirms clearing all checks on all phones. Clear targets only the selected check, with confirmation.
- Client polls every2seconds while visible, skips unchanged revisions, queues/retries failed mutations in sessionStorage, and keeps active check per table on the device. Offline/pending status is visible; manual waiter view requires saved state. Show waiter includes all checks and Vietnamese dish names, no inbox messages or staff app integration. QR bank payment remains unconfigured and honest.
- Local real-D1 API tests passed five concurrent additions, retry deduplication, separate checks, table isolation, invalid token/item rejection, stale-visit rejection. UI passed five independent Chromium contexts, common/named totals, selected-check clear, offline recovery, reload, four widths, end visit. Normal menu-only regression passes;70 grid/language/group cases pass. Screenshots outputs/sunsea-shared-cart-390.png and sunsea-shared-waiter-390.png. Test script chat work/check_shared_cart.cjs.
- Frontend changes are deliberately not pushed/published yet: the required public backend approval is pending. Existing published ea300ce remains working. Next: get explicit approval, update site access, verify deployed backend anonymously with table tokens and real CORS, rerun shared-cart test against production, reset test tables, commit/push frontend and verify Pages. Never claim cross-phone sync is live while the backend is owner-private.


### Shared cart activation approved — 25 Oct 2026
- User explicitly approved public server access for QR guests. Sites access changed to public successfully; no ChatGPT sign-in is required. This supersedes the preceding pending-approval notes.
- Fresh tests against the deployed D1 API passed concurrent updates from five users, deduplication, check separation, table isolation, token/item validation and ended-visit rejection. Five real Chromium contexts also passed with direct cross-origin browser requests from the exact GitHub Pages origin (real CORS, no API proxy).
- Menu-only UI remains Show the waiter + payment QR; no staff order sending, bill requests or tips. Existing full-mode restore switch remains intact.
- Frontend release now authorized: push prepared ab0481b plus this release note, verify GitHub Pages and real hosted table QR flow. Source site/version IDs are unchanged. Printed QR cards for provisional tables1–12 are chat outputs/sunsea-table-qr.pdf (3 A4 pages, four codes per page), derived from existing capability links. General menu URL remains unchanged; table codes carry their own t/room query parameters.

- 25 Oct: per user request, Sun&Sea generated-photo caption ph2 now says only «Подача в кафе может отличаться.» (equivalent in all5languages). Removed the menu-description illustration wording from the visible dish/lightbox captions. Applied in the Sun&Sea builder only, including full/standalone builds; shared Chez Oanh template unchanged.


### Per-position preferences, preorder display, and waiter-entered prices — 26 Oct 2026
- User requested comments and quick wishes per dish, replacing the ambiguous whole-check wish controls. New menu-only layers item-preferences.js and item-availability.js are injected before shared-cart.js. Full-mode restore switch and original shared engine remain untouched.
- Each basket position has Preferences and an editor (comment up to300characters). Food: not spicy / spicy / very spicy plus no coriander. Drinks: with ice / no ice, no sugar, no milk. Spice levels and ice choices are mutually exclusive; strings and Vietnamese waiter summaries cover all5languages.
- When a position has multiple portions, a checked option applies edits to ONE portion. It becomes a separate line using sid|item|option|UUID. Existing three-part base IDs remain unchanged. Menu counters aggregate base/custom lines, +/- can remove a customized portion when no plain one remains. Names/prices/photos in data.py unchanged.
- Metadata is local in ss_menu_item_notes for ordinary links; QR carts store per-check notes keyed by full position key. Server itemNote operation atomically splits a portion, validates flags, length, and optional entered price, and deduplicates retries. Existing cart rows need no schema migration.
- Both preorder dishes (ss_chef|9 hot smoked fish, ss_chef|10 smoked shrimp) are moved visually to a separate Preorder only group within Chef's specials; still viewable, no cart/preference controls. Positive additions are rejected server-side. Existing preorder cart lines are removed during state normalization / local initialization.
- Unknown-price beer prawns remain addable. A strong amber notice stays with the item in menu/cart/waiter view. Enter price opens a dedicated waiter prompt for the per-portion VND price; editing preserves comment/flags. Metadata price is a whole positive integer up to100000000; totals recalculate and synchronize. Entered price is labeled as entered, not authenticated as restaurant-approved. Original fixed menu prices are never overridden.
- Source backend published commit b8837370eecdcde8000fdbc458ea8bc41eecc914, saved version appgprj_6adca4daa9c08191ad3b1da3a32d99d7~appgver_e3c56f7a56848191a26ba8f787c4d021. Same Site/API and public access preserved.
- Verified real browser local/shared adapters, split-only-one portion, reload, HTML escaping, all5languages, Vietnamese waiter notes, food/drink flag separation and exclusivity, unknown-price entry/recalculation/sync, visible unorderable preorder dishes,4widths.70 menu grid cases and menu-only regression pass. Backend state tests cover isolation, idempotency, invalid metadata/prices, preorder rejection, deletion/clear. Test scripts chat work/check_item_preferences.cjs and backend check-item-notes.cjs. Screenshots chat outputs/sunsea-item-preferences-390.png, sunsea-item-preferences-cart-390.png, sunsea-enter-item-price-390.png.

- 26 Oct: waiter-summary dish names prioritize Vietnamese:22px desktop /20px mobile, bold dark; guest-language counterpart16px /14px muted. Vietnamese-only view keeps the large primary size. Scoped to #waiterView; both local and shared check markup supported. Verified5languages x4widths.

- 26 Oct: bottom cart capsule button uses t.order (RU «Мой заказ») in local and shared table carts. Inside the cart, Show the waiter remains t.showW. Verified all5languages.

### Sun&Sea Metrica — 26 October 2026
- Owner approved Terms at action time. Created free Yandex Metrica counter113805286 in owner account; timezone Asia/Bangkok (UTC+7). Webvisor remains off. Goals674689017 add_to_cart and674689314 waiter_view_opened created through UI.
- analytics.js is injected only in menu_only mode after shared-cart. Async official tag; no recording/clickmap/link tracking. Pageviews, user additions and opening waiter summary tracked. Amounts use explicit amount_vnd/item_count/unpriced_items parameters, NOT ecommerce purchases/revenue. Opens across different phones/reopens are actions, not unique confirmed orders or sales; do not sum them as revenue. Server deduplication of confirmed orders is not implemented.
- QR room capability captured into tab-scoped sessionStorage keyed by table before analytics removes query secrets/hash. Sanitized URL retains only table number. Reload restores cart access in same tab, ordinary root link stays private; original printed QR unchanged. Referrer policy no-referrer and origin-only analytics referrer. Never pass comments/check names/capabilities to analytics.
- VM tests cover sanitized URLs/referrer, async initialization, add/show triggers and duplicate open guard, VND parameters, session reload/table isolation and compiled built scripts. Browser local add/cart/waiter checked with no console errors. Full-order restore mode excludes analytics layer.

- 27 Oct2026: user requested End visit in every standalone cart. New finish-visit.js is injected after shared-cart and skips QR shared carts (existing shared finish unchanged). Ordinary menu now has localized End visit below payment QR, confirms before clearing local cart/preferences through current clearCart adapter and closes stale waiter/payment views. Full-order mode remains untouched. VM tests passed five languages/local and shared branching; browser tested cancel preserves cart, confirm clears and reload stays empty, no errors.

- 27Oct2026: user requested fruit alongside glasses as in printed menu3433 (juice) and3430 (smoothies/yogurt). Replaced19 cutouts:6juice +7smoothie +6yogurt, generated via built-in imagegen in9paired sheets +1single (user-approved economical paired workflow). Original glasses/drink colors retained; appropriate fruit/berries/carrots and banana/cacao/peanut props by composition, true transparency. Technical split at clean transparent center seams without resampling; previous candidates only in chat work/drink-fruit-refresh, not repo. Refresh references/sheet hashes/crop boxes in drink-image-provenance.json. Names/prices/IDs unchanged; lazy480/detail960 encoding unchanged. Verified19sources/38unique responsive alpha WebPs, desktop and390px menu loading/layout. Total thumbnails7955KB (was7737), near-viewport loading retained.

### PENDING, unpublished: banner QR browsing-only mode —27Oct2026
- Public banner URL: https://dellviktoriapro.github.io/qr-menu/sun-sea/?view=preview . Read-only menu, no cart/order/table API; works in menu_only and future full restore. Ordinary table QR unchanged.
- User explicitly deferred messenger contacts until restaurant supplies them and requested continuing with the reservation form. This supersedes the earlier do-not-publish interpretation. publicContact=null is honest: booking form and Russian message/copy work; WhatsApp/Telegram/Zalo links and Pre-order stay disabled until configured.
- Native interactive floor plan from supplied photo:17 tables. User clarified27Oct:10,11,12 each10 seats, room total30. Table mapping in table-layout.json; no guessed availability. Reservation is a request confirmed by restaurant; dates/times use Vietnam UTC+7. WA/TG support draft URLs; Zalo opens chat after copying message, with explicit paste instruction. No messages automatically sent.
- Source booking-core.js validates capacity and future calendar date, booking.js renders5 languages and always prepares Russian request. Do not send booking text/contacts to analytics. Banner QR must use exact ?view=preview URL.

28Oct2026: User removed Pre-order button from public banner menu. Footer now only Book a table; booking contact pending as before. WA/TG prefilled drafts; Zalo copies then opens chat, guest pastes and sends.

28Oct2026 split bills: shared-cart selector is created once; polls update status without replacing focused select/options. Bottom capsule shows active check name/neutral avatars and opens billPicker (choose/add check). Shared cart row supports420ms pointer hold/drop, desktop native drag, plus explicit Move button. Transfer moves whole row and keeps notes/flags/entered price using one idempotent backend move operation (quantity + unique targetKey). Backend Sites v3 commit3e0779e3aad25878c3285b0a8adf5043a61701a9 deployed, same URL/audience and D1 state. Tests run on isolated local fixture, never reset live guest carts. Public preview and full ordering restoration unaffected.

28Oct2026 final user clarification: EXACTLY TWO menu modes. Valid table QR(t+room, or remembered room for t) enables shared ordering and split bills. All ordinary root/banner URLs default to read-only browsing+table booking, with no cart/order. Explicit view=preview always read-only even with a table token. No private/local cart mode. Unpublished local-bill adapter experiment was removed before committing; old private selection storage retained but never activated without QR. Permanent root URL unchanged; table QR links unchanged.

28Oct2026 beer update: existing beer indices0-5 unchanged. User supplied replacement packaging references for Saigon Lager(renamed ru Сайгон зелёное Лагер,25000) and Saigon Special35000. ph/beer_1.png and beer_2.png replaced with reference-based built-in imagegen alpha product cutouts. Appended ss_beer indices6-9: Fresh Lager PET30000(no guessed volume), aluminum Fresh Lager1L70000, Gold1L80000, Black1L90000. Four new ph/beer_fresh_*.png and mapping. Paired sheets split exactly at center, original pixels/alpha retained; metadata beer-image-provenance.json. Backend catalog adds only ss_beer|6..9|0; Sites v4 commit45adc55a2fdc138f937be5d4ce805d7869635f71 deployed same audience/API. Local fixture accepted4 additions and total630000 with pre-existing2x180000; no live guest cart modifications. Compact meat-variants class only for smoked_mash/pasta: label next to price, conversion below; responsive controls remain within grid.183 photos now.

28Oct2026 restaurant booking contacts supplied by user: +84 79 707 44 86. publicContact configured WhatsApp +84797074486, Telegram phone +84797074486, Zalo https://zalo.me/84797074486. Booking links now enabled; WA/TG carry Russian draft, Zalo copies for paste. No messages sent by agent. No Pre-order button, exactly2 modes unchanged.


### 28.10.2026 — немецкий в обоих меню Sun&Sea
- Добавлен шестой язык Deutsch (de), с немецкими названиями всех 183 позиций, 25 разделов, описаниями, вариантами и пометками. Переведены корзина, пожелания, разделение/перенос чеков, завершение визита, QR-оплата, информация и бронирование.
- Переводы каталога: `_src/sunsea/german-catalog.json`, строгая проверка наличия: `german.py`; UI: `german.js` и de в словарях слоёв. В собранной позиции немецкое название находится в индексе 8; цена/фото/extra остаются в 5/6/7. ID заказов и серверный каталог неизменны. Поиск включает немецкое название.
- Deutsch доступен в обычном публичном меню с бронью и в меню QR стола с общей корзиной. Цены при выборе de — VND. Заявка на бронь остаётся на русском согласно решению Марго; в экране официанта вьетнамский остаётся крупным.
- Окно языков поднято над нижней кнопкой бронирования: шестой язык не перекрывается.
- Проверка: `node _src/sunsea/tests_german.cjs`; тесты обоих режимов, селектора чеков, долгого нажатия, бронирования и контактов. Проверены мобильный и компьютерный интерфейсы. Ссылка меню прежняя.


### 28.10.2026 — QR по реальной схеме и немецкий на А3
- 17 столов: 1–8, 10–12, 14, 15, 18, 19, 22, 23. Для 11 существующих реальных номеров сохранены прежние ссылки, добавлены 6 новых; отсутствующий на схеме №9 исключён. Никакие чеки гостей не очищались.
- В существующем Sites-проекте `appgprj_6adca4daa9c08191ad3b1da3a32d99d7` обновлён только секрет TABLE_CAPABILITIES (SHA-256 ключа → номер стола), применён повторной публикацией сохранённой версии 4 с env revision 2. Публичный доступ не менялся. Все 17 номеров проверены через GET API.
- Новые QR-таблички: морская шапка, крупный номер, светлый силуэт справа, шесть языков. Печать: 5 листов А4 по 4 карточки, отдельный PDF А6 (17 страниц), ZIP 17 PNG 300 dpi. QR векторные, без декора поверх модулей. А3 дополнен немецким заголовком, подписью и DE в списке языков; QR А3 по-прежнему публичный `?view=preview`, без заказа.
- Исходники генераторов и инструкция: `_src/tables-qr/sunsea.py`, `sunsea-banner.py`, `README-sunsea.md`. Файлы с room-ключами и печатные QR хранятся только в локальных outputs задачи, не в публичном GitHub. Перед будущей заменой кодов сохранять действующие ключи столов.


### 02.11.2026 — контакт Telegram и Wi-Fi на QR-табличках
- Telegram ресторана заменён с телефона на предоставленный Марго ник `Evgeny_Raid_Kitefamily`. HTTPS `https://t.me/Evgeny_Raid_Kitefamily?text=<заявка>` открывает профиль Evgeny Raid; черновик заявки по-прежнему на русском, отправку подтверждает гость. WhatsApp/Zalo без изменений.
- На каждую из 17 табличек добавлены векторный символ Wi-Fi и пароль `83838383`, без подписей на разных языках. QR-ссылки не менялись. Пересобраны А4, А6 и ZIP PNG; все 34 растровых кода декодированы, пароль проверен на всех карточках обоих PDF.

- 02.11.2026: по уточнению Марго полоса со значком Wi-Fi и паролем на QR-табличках повёрнута на 90° и размещена вдоль левого края, вне белого поля QR.


### 02.11.2026 — отдельная готовность кухни и бара в приложении
- Исправлена общая кнопка kReady: завершает только явно указанную станцию bar/kitchen. Во вкладке «Всё» две отдельные кнопки для станций, которым ещё есть что готовить. Глобальный статус ready и readyAt появляются только после готовности всех позиций.
- Карточки во вкладках «Бар»/«Кухня» разделяют готовящиеся и готовые позиции независимо от общего статуса. Официант видит отдельные плашки «Бар: Готов» / «Кухня: Готовится», частичные заказы доступны во вкладке «Готово» и вызывают уведомление именно о станции. Уведомление о всём заказе и «Вынес» доступны только при полной готовности; served защищён проверкой ready.
- Готовность хранится в существующих item.done; stationReadyAt содержит время по станциям. Существующие заказы не сбрасываются. Никаких связей с отдельным меню Sun&Sea не добавляли; изменены только _src/ops/tpl.html и собранный demo/index.html.
- Регрессионный тест: `node _src/demo/tests_station_ready.cjs` — смешанный заказ в обоих порядках завершения, одна станция, повторные клики, чекбоксы, защита незавершённого заказа, раздельные карточки и уведомления. Проверен реальный сценарий в локальном UI, мобильный экран 390px, светлая/тёмная темы.

03.11.2026: Zalo бронирования Sun&Sea заменён по просьбе Марго на +84 788 98 09 09 (https://zalo.me/84788980909). WhatsApp и Telegram сохранены.



### 03.11.2026 — Supabase staff platform foundation
User chose Supabase for independent multi-restaurant staff app, owner analytics persists. Organization Restaurant Platform, development project restaurant-platform-dev / vppgtrbewgqigfinknex, Singapore, Free. _src/platform contains bootstrap, rollback-only SQL security test, design and plan. Ten rp_* tables installed with RLS, composite tenant FKs and NO client grants. Two-cafe owner/waiter/anonymous/revoked membership tests passed; fixture users and grants rolled back (0 cafes, 0 test users, 10 protected tables, 0 exposed). Logical DB11MB, not total disk. Existing demo remains local browser storage; no live sync/auth/analytics integration yet, no SunSea menu integration. Next: real auth/invitations and transactional role-scoped commands, then app adapter, realtime, analytics and production readiness. Prior claims that Free is sufficient long-term or push/Zalo delivery guaranteed are superseded: production capacity/pricing/delivery require measured checks. No credentials in repository. Bootstrap is not CLI migration history; establish versioned migrations before later changes.


### 05.11.2026 — printed dish references in waiter summary
- User requested original printed menu numbers ONLY in Show the waiter, while browsing menu remains unnumbered. Reviewed supplied photo_5388814128660553430..3476 pages and existing data: all183 catalog identities,135 printed codes,48 without a supplied printed number. Existing extra.n values matched; no catalog IDs/prices/number assignments changed.
- waiter-menu-reference.js renders exact string extra.n plus Vietnamese section name above dish names in BOTH menu-only and shared-cart waiter summaries. Leading zeros (025,01), decimals51.1/51.2 and printed duplicates96/97 retained. Section label disambiguates repeated codes, especially drinks/risotto/marlin. Quantity remains separate; Vietnamese dish title remains20/22px.
- printed-number-audit.json records all item keys, Vietnamese identities, source page filenames/hashes, exact codes or null. Fresh beer additions and all unnumbered posters do not receive invented indices. tests_printed_numbers.cjs verifies all183/135/48, customized portion/variant keys, both renderers and built JS syntax; tests_german.cjs passes.
- Browser QA used only local127.0.0.1 fixture API (two checks, decimals,leading zeros,duplicated96,unnumbered chef dish,customized key). Six languages and390/1280 widths verified; no live table/cart changes. Existing backend and public preview unaffected.

05.11.2026 user clarification overrides poster numbering: ss_pasta|9 shrimp risotto=096, ss_pasta|10 seafood risotto=097, ss_coffee|9 cacao latte=010, ss_coffee|10 coconut matcha=011. Keep ss_tuna|6=96, ss_tuna|7=97, ss_noodles|3=10 and ss_rolls|1=11. Do not strip leading zeros or reapply the older photo transcription. Audit keeps printedNumber plus user-clarification authority. Source catalog and built DATA updated; explicit regression asserts all eight distinctions. Local waiter UI verified all eight, no live carts changed.


### 06 Nov 2026 — shared app sidebar design and live staff slice
- User chose dark direction B (blue/cream/orange), then explicitly required the COMPLETE /demo/ interface as design/function baseline, with left navigation; same style in platform admin.
- _src/app-theme/platform-chrome.js and platform-shell.css are shared by demo and /app/. Preserve original staff controls, owner sub-tabs, notifications, split checks, QR/tips, stop list and history. Do not replace full demo with the smaller server slice. Mobile drawer must preserve focus/keyboard access and avoid horizontal page overflow.
- Server operational RPCs are ENABLED with explicit approval: rp_my_cafes, rp_operational_snapshot, rp_operational_command, rp_owner_stats. Anonymous and direct table reads remain closed. Owner golikova_viktori@mail.ru confirmed live access and saved a manual order. Do not reset it. Guest menu orders are NOT connected yet; Sun&Sea stays independent.
- Current sources/status/remaining staged plan: _src/staff-platform/STATUS.md and SERVER-CONNECTION-PLAN.md. SQL fixtures roll back. Remote migration history remains unreconciled; never db push the manually-applied baseline.

### Full original app migration correction (user confirmation 2026-11-06)
Do NOT expand operations.js as a replacement product. User requires original `_src/ops/tpl.html` screens and all original features connected to Supabase. See `_src/staff-platform/FULL-APP-PARITY.md` + `docs/superpowers/plans/2026-11-06-full-app-server-migration.md`. `full-state.js` + `build-full-runtime.py` are tested internal integration foundations, NOT activated production. Do not publish the QA compiler output or claim staff onboarding/QR/full reports work before server contracts and cross-device tests. Preserve actual cafe data. Cafe/owner identity should appear only in the left sidebar, no duplicate top header.


09 Nov 2026: guest backend activated after explicit approval (guest-orders Edge capability auth, private SQL transport, membership-scoped staff RPC). Original incoming card compiled, Chez Oanh real-server menu adapter prepared. No Sun&Sea edits. STATUS.md has exact tests/limits: guest bill requests/payment/tip display still directs to waiter; full original parity and real authenticated-owner + guest QR E2E pending. New migration records source only; remote history remains unreconciled. No real QR issued or real orders reset.


## 2026-11-09 — Original working UI and link-only staff onboarding
User approved guest service access and link-only staff onboarding. Installed guest-service.sql + enable-guest-service.sql, recorded-edit.sql, staff-links.sql + enable-staff-links.sql, then guest-lazy-visits.sql. guest-orders and staff-access Edge updated in Dashboard. New migrations record exact source only; remote history remains unreconciled: never db push baseline.
Original ops/tpl.html renderers compiled by build-flow.py: waiter cards/tabs/mine/history, editor, split checks/bill sheet, kitchen/bar, workbench and stop switches. Business writes use authenticated RPC; no local mutation fallback. Full-state adapter retains historical names/prices and exact line IDs. Source report/staff modules remain intact. New incoming queue, persistent guest service notices, independent station readiness and opt-in foreground sound. Palette changes retain navigation/status semantics. Guest per-item wishes, private payment/tip QR context and immutable service retries attached only to Chez Oanh. PWA shell caches no auth/order/payment data; no closed-browser push claim.
Server rollback tests PASS: link invite reserve/manual owner code approval/one-use/role/block, historical editor atomicity, guest service scope/private contact isolation/no automatic payment/idempotency, lazy financial bill (scan alone creates none, first order one shared bill, close invalidates visits). All 15 staff-platform CJS scripts pass with NODE_PATH platform-build dependency cache. Local original source UI/editor and 390px fixture checked; input survives polling, no horizontal overflow.
STATUS: frontend publication and real newly compiled UI/staff registration E2E pending at this entry. Prior real guest order #2 completed120000 VND on table3 with old UI; real table1 preserved. Staff password must be entered by user. Real cafe table numbers/payment QR not provided; configured1/2/3 are test tables. Waiter serving remains assigned-order scoped. Sun&Sea unchanged.


## 2026-11-09 — Live staff test and dialog repairs
User manually approved test waiter and signed in through personal link. Real order#3/table3:130000VND accepted/sent by waiter; owner marked stations separately; waiter served bar while kitchen still cooking, then kitchen; guest cash bill request persisted. Closed via the former service dialog, recorded cash only (no bank transaction). Owner report:2 paid checks250000=120000 earlier+130000; old table1/order1 retained. Guest reload correctly refuses closed visit. Personal waiter has no owner/staff/analytics access. No background push claim.
Live original bill sheet exposed missing overlay control lookups (null bX onclick): original markup uses unprefixed child IDs, compiler only searched prefixed overlay IDs or main root. Fixed overlay child lookup; actual local bill/editor UI checked. Two-check cash/card payload preserves check UUIDs; sheet stays open during delayed/failed receipt and closes only on success. Guest total falls back to authoritative submitted quote before acceptance; accepted table context remains authoritative; closed visits show zero. Personal staff login no longer reopens signup on initial Auth callback. Removed duplicate outer service banner, retaining original bill-request controls.30-second escalation constant aligned. Server tabs/manual action match approved blue/orange styling.18 CJS tests PASS;390px iframe has374/374 client/scroll width; one bill-request button. No server grants/schema changes.
Current fixes local verified; publication/live repaired-sheet verification pending at this entry. Temporary QA pages removed before commit. Remaining real launch inputs: actual table numbers and cafe bank QR, real staff invitations. Existing test totals are test records, not business revenue. Remote migration history still unreconciled: never db push baseline. Sun&Sea unchanged.


## 2026-11-09 — Published repair verification and staff alignment
bd03bf6/Pages42654258605 succeeded. Actual waiter created control order#4/table3 blackcoffee40000VND, owner bar-ready, waiter served and closed via repaired ORIGINAL bill sheet: cash -> arm -> confirm -> server receipt -> sheet hidden/table3zero. Owner report3paid testchecks290000VND; waiter2checks170000. Old table1 preserved. Screenshot repaired-bill-live(-stats).png in local task workspace.18CJS tests pass. Root HTML cache initially retained old release; temporary ?check=fixes2 used for browser verification; stable app URL unchanged. Installed app Refresh button fetches data, not code; open page must reload for new assets.
New screenshot fixes: team action controls moved inside a normal table cell instead of flex td; all5cell borders share y-coordinate and rowheight71px in browser test. On-shift orange badge is status-only (no permission/action changes). Original station tabs now override old global orange text on orange background; measured dark rgb21,34,53 on orange rgb244,114,30 both selected/unselected needs-action. Source tpl.html unchanged; compiler/staff.css/flow.css only, no SunSea changes. Local browser regression passed, publication pending at time of entry.


## 2026-11-09 — Personal header and closed tab
User requested removal of off-shift warning/disabled identity picker; shift Open/End control in cream header, cafe name orange at sidebar top, closed orders as a true tab, and static soft missing-tip-QR highlight that disappears once uploaded. Implemented only server shell/compiler, original demo and SunSea unchanged. Closed tab filters served orders whose bill is closed; unpaid served rounds remain available through tables. Shift remains authoritative RPC, no local role/identity changes. Header own QR state loads once via existing staff snapshot API and refreshes after upload/removal/manual refresh, no new public/private grants or SQL. Role-scoped personal header hides for kitchen/bar; own QR/profile stays existing endpoint. Removed duplicate shift control inside profile when shell owns it.
QA: closed fixture only paid#88; new tab retains actual history; shift toggles Open/End from server mock; missing QR animation none/highlighttrue, loaded QR animation none/highlightfalse; no meSel; no off warning;390px iframe375/375. Earlier staff table alignment and orange tab contrast fixes included in this release.18test scripts PASS. Publication/live UI read-only verification pending at this entry; all earlier real checks remain preserved.


## 2026-11-09 — Workbench spacing and palette contrast
Latest screenshot requests included alongside prior controls/team/tab fixes. Workbench nested waiter/prep panes now have18px component gaps; section title/card gaps12px, panel gap22px, single card column per panel.390px fixture390/390 no horizontal overflow. Table side strips use a contrast-selected foreground per palette swatch; removed blackening gradient/opacity. Green table1 measured rgb2,40,37 with text255,249,242; medium/light swatches use dark16,24,32. Dark green/wine/sand/clay unit cases pass. Blue atelier header orange#f4721e, navy buttons/text/attention chip; missing QR highlight still static, no blinking. Other palettes retain their headers. Root data-palette only styles UI, no role/financial/state changes.
SW navigation now revalidates HTML with cache:no-cache and registration updateViaCache:none; never force-reload an open/unsaved form, no order/auth/payment cache.18test scripts and generatedJS syntax PASS. Source documentation/QA covers all prior requests: original bill/editor, teamalignment/shiftpill, tabtext, header personalcontrols, closedtab, QRstate, workbench/themecontrast. Local screenshots/fixtures are tests; final publication verification pending at this entry.


## 2026-11-24 — Occupied hall tables
Live QA found design-finish.css overrode the occupied-table colour on desktop. Added final-shell is-occupied overrides at every viewport, keyed to an open bill rather than preparation state. Fully served unpaid tables remain highlighted; free tables remain quiet. Verified real open SunSea table23 and local independent bar/kitchen serve, full opacity after service, and bill preview with OK/Cancel and no payment selector. Printer hardware API still pending.


## 2026-11-24 — One bill preview from orders and hall
User confirmed hall map must not expose payment method selection. Both order Issue bill and hall openBillSheet now use showBillPreview: all bill rounds, total, OK prints and Cancel closes. No payment/closing command is sent by this preview. Existing financial records and RPCs unchanged. Regression bill-preview-test.cjs verifies combined rounds, cancel, print and no payment controls.


## 2026-11-24 — Pending closed-bill management release
User now explicitly allows platform admin AND actual cafe owner to review/delete closed receipts (supersedes Nov23 owner-only rule). Prepared migration 20261124045602_closed_bill_review_actions.sql with exact actual membership/platform admin predicate, validated atomic bulk IDs, soft delete/restore and unchanged finance. No waiter/manager/station access. Snapshot can_review_bills is authoritative. UI: top per-card Checked replaces Paid badge; Checked all targets displayed IDs only; Delete with confirmation; deleted section and Restore. PGlite security tests and CJS rendering regressions pass. NOT APPLIED TO LIVE / NOT PUBLISHED: Chrome bridge timed out for inventory, old tab and fresh-tab operations even after user said connected. Requested extension disable/enable and reload Supabase. Do not publish UI before applying this migration. Browser confirmation policy requires action-time confirmation for adding admin review/delete server authority; request once connection recovered and concrete migration ready. Never db push unreconciled baseline.


## 2026-11-24 — Closed-bill management server enabled
Chrome connection recovered after ChatGPT extension restart. User gave action-time approval. Migration 20261124045602 applied successfully via SQL Editor to vppgtrbewgqigfinknex. Live transaction test PASS admin/owner bulk review, reversible deletion/restoration, outsider denial, unchanged orders; rollback preserved actual review/deletion flags. Prior pending-release note superseded. Publishing UI and visual verification follow.

Live release 458b766 Pages succeeded. Verified actual SunSea Closed tab: global Checked all(2), two per-card Checked buttons replacing Paid, two Delete buttons. Mobile 390px override: document client/scroll width417/417, all controls present; override reset. No live receipts reviewed/deleted by UI QA. Screenshot closed-bills-controls-live.jpg in task workspace.


## 2026-11-24 — Staff list and rich test submission repair
Removed obsolete readiness-notification settings from staff screen. Multi-role picker now lives collapsed inside each original staff row; removed duplicate oversized role cards. Same member_set role payload, no access changes. Test-entry adapter previously referenced lineNotes/notesId/saveNotes inside the skipped legacy IIFE; ReferenceError was masked as uncertain delivery. Adapter now owns note state/editor, preserves global and item notes, has explicit safe retry retaining UUID/body for uncertain network errors, and distinguishes preparation/server rejection from connection failure. test-menu-submit-test.cjs executes the actual adapter without legacy locals and verifies real fetch invocation, notes, loss/retry, exact same UUID/body, single cart clearing. QR capabilities and standalone menus unchanged.


## 2026-11-24 — Prepare before accept, issue closes bill
User final flow: edit/save draft BEFORE Accept. Accept sends immediately without dialog. Manual table input on incoming card and editor; local draft scoped cafe/actor/submission, preview notes/additions, retry same UUID/body. Added item IDs/quantities/notes only; rp_prepare_incoming server stamps authoritative names/prices. General tags only kid/together/drinksfirst/nospicy/spicy; spice and serving order opposites exclusive. Existing printed numbers now applied to incoming items using matching menu IDs; user confirmed positions without menu numbers must remain unnumbered. No new numbering/public-menu changes.
Role picker is top-layer auto popover anchored to summary, compact horizontal checkbox labels; row height stays fixed. Removed duplicate Print receipt action. Issue bill OK invokes idempotent rp_bill_issue, closes bill/frees table then prints; retains order/check history, never fabricates payment method/payment or served status. Active queues exclude closed bills. Physical printer API still absent: print uses system/browser print.
Migrations 20261124052945 and 20261124093649 applied via Supabase SQL Editor. Live transaction PASS notes/additions/server prices/drinksfirst/manual table/bill close/retry; rollback preserved live data. Local PostgreSQL and CJS tests PASS. UI editor manually tested local save payload; publication and final popup visual check follow.

Live release580077c verified: actual served SunSea order shows only Add-on and Issue bill (no duplicate Print); historical printed №02 remains, unnumbered chef dishes unchanged per user answer. Actual owner staff-role popover row measured70.89px before/after opening, compact checkbox rows in top layer. Local editor UI verified manual01, original note, added coffee note, drinksfirst, Save changes payload; accept CJS verifies no dialog. Live SQL complete path PASS with rollback. Screenshot roles-dropdown-live.jpg in task workspace.

## 2026-11-24 — Dated receipt history and deletion statistics
User final semantics supersede earlier deletion notes: Reviewed removes from pending queue but keeps every statistical total and dated receipt history. Delete remains recoverable via Deleted/Restore but excludes the whole bill's orders and payments from ALL owner report aggregates and platform cafe summaries. Migration 20261124132208 applied via Supabase SQL Editor: owner_stats updated, live admin_overview narrowly patched preserving phone fields, new owner/platform-admin-only rp_bill_history uses cafe local dates and includes full checks/rounds/items. No new recipient or role authority; managers/waiters cannot retrieve dated history.
UI adds Closed -> Pending / History by date with date input and available-date picker. Delete has one modal, exactly Delete/Cancel; no extra post-delete dialog. Hall and order bill preview retain full item list before Print receipt (renamed from OK), server-close then browser/system print, no payment selector. Printer API still pending. History includes archived table identity without reintroducing inactive tables on hall map.
PGlite tests PASS reviewed retention, deleted exclusion, restoration, waiter denial; CJS history rendering/print/cancel PASS. Live transaction PASS review retained in dated history/statistics, deleted removed from owner/admin totals, restore totals; rollback preserved real bills. Build prepared; publication and visual QA follow.

Live release3d12b9c / Pages45404311758 succeeded. Actual SunSea history date2026-11-21 shows two Reviewed receipts615000VND and245000VND (second includes2rounds). Changing date updates loaded receipts. Delete UI verified single modal Exactly delete?/Delete/Cancel; cancellation preserved data. Bill preview shows item list+total, Print receipt/Cancel, no payment controls. Mobile390 override measured417/417 client/scroll width, reset after QA. Screenshot receipt-history-live.jpg in task workspace. Live QA did not delete/review/close any actual bill; transaction test rolled back.

## 2026-11-24 — One compact multi-role picker for invitations
Invitation creation/reissue now uses the same top-layer checkbox role dropdown as existing staff rows; removed separate primary select and Additional roles fieldset. Save collapses dropdown and shows selected role names; Create invitation still submits the existing role/roles contract. At least one role required. Name/roles draft survives polling/rerender; reissued link retains all selected roles. Popup uses div inside invitation form to avoid nested forms; shared row popover remains form-based. No server/auth/role authority changes. Local actual browser fixture verified waiter+bar payload, draft survives rerender, empty selection blocked, desktop/mobile and light/pine palette popup. Publishing/live QA follows.

Live release1643323 / Pages45437560261 succeeded. Actual SunSea invitation now shows single compact role dropdown; waiter+bar selection survives Save and quick reopen (top-layer panel remains open). Old Extra roles removed. No invitations created/revoked and no member permissions changed in QA. Actual390px mobile popup240px within viewport44..285, client/scroll417/417; viewport reset. Existing live invitation Vladimir retained. Screenshot invite-roles-live.jpg in task workspace. Temporary fixture/server removed/stopped.

## 2026-11-28 — Second owner, real background push, LAN print bridge
User explicitly approved server activation and a personal phone invitation for Mina as second SunSea owner. Multiple phone-owner migration applied: old owner remains active, each invitation independently phone-bound and admin-approved, display name retained. Invitation created on28Nov; token is only in local task invitation.txt, never in Git. Mina must choose her own password/register and then be approved; no active membership fabricated.
Push SQL and order-push Edge deployed. Signing keys stay private in DB; bootstrap requires verified active platform admin, delivery requires random worker key, endpoint allowlist, per-subscription leases/retries and cleanup. New/table and online messages generic; reminder due at180seconds, next60second scan sends once only while pending. Active owners/managers and on-shift waiters with per-device opt-in receive messages. Service worker handles closed/locked app push and click. Profile has Enable/Test(not an order)/Disable; logout unsubscribes. No order/contact/financial data in lock-screen payload. Scheduler rp-order-push registered. Production initialization/device receipt testing and final publication pending at this entry.
LAN migration applied with no routes enabled and no live bridge paired. UI now models Kitchen=orders / Bar=final receipts, private IPv4+TCP port+58/80mm. SameIP+sameport for both is rejected, not assumed to be two printers. Owner-only config/pair/test; revocable cafe-scoped bridge token polls queue over outbound HTTPS; only test paper from test controls. Kitchen jobs transactional after accept; receipts queued after bill close, one transport only (bridge OR browser fallback). Expired lease => uncertain, NEVER auto-reprint. Node bridge rasterizes RU/VI to ESC/POS using pinned canvas+lockfile. Sent=TCP flushed, not sensor proof. User explicitly forbids printing any real order/check as a test. No hardware access/IP-of-second-printer/always-on-cafe-computer confirmed, so physical connection NOT verified. Screenshot shows one printer192.168.1.200, 80mm, Other Ethernet model; group switch is routing, not second printer address.
Local PostgreSQL tests PASS multiple-owner approvals/phone binding, push roles/tenant+SSRF/leases/reminder, print routes/test-only payload/idempotence/uncertain-no-retry, raster576/384 using real canvas without network; Edge test PASS; login and bill-preview tests PASS. Browser local mock verified separate routes, dedicated rp_print_test(no order ID), mobile/light+pine controls. Remote migration history still unreconciled; never db push.

Live releasebc47941 / Pages46148104814 succeeded. All three migrations applied and verified after Chrome Translate caused a Dashboard rendering error (read-only preflight confirmed all installed before continuing). order-push deployed with custom authenticated worker/admin logic; platform admin initialized VAPID keys via app UI (no signing secrets in browser/source). Scheduler job1 registered. Actual desktop browser subscribed after notification permission; test-only event delivered state=sent with null error. Test subscription then disabled/removed; phone lock-screen receipt still requires per-phone permission and physical-device check. No real order was created/accepted/printed by QA. Actual pending Mina invitation visible beside original active owner. Live rollback test PASS owner preserved, test print contains no order/items, signing-key RPC denied to clients; all transient routes/bridge/job rolled back. Actual printer UI desktop/mobile417/417 no horizontal overflow, correct kitchen/bar groups and explicit test buttons. Physical printers NOT connected: no cafe LAN computer/pairing or second target confirmed.
Follow-up polish: notification status and pending permission UI protected from5second polling; success/status cache survives re-render; printer field spacing compacted. Publishing and final verification follow.

## 2026-11-28 — Test printing without enabling real orders
Applied20261128131638: test jobs validate saved LAN target and pairing but do NOT require production enabled. Polling accepts is_test jobs on disabled routes; real jobs remain excluded while switches off. This explicitly satisfies user instruction: no real order/receipt is output during connection testing. Local regression now verifies test queue while all routes disabled, then real-routing behavior separately. Source bridge validates IPv4 spelling and translates general order flags to readable labels. Live final state: push enabled, cron active, desktop test subscription removed, paired bridges0, production routes0. Physical printing still unverified/not attempted.

Final releasefc697f6 / Pages46148949759 succeeded. Actual live profile enable completed with visible success surviving polling; disable completed and SQL confirmed subscriptions0 afterward. Push server+cron remain enabled. Actual live printer dialog shows independent Kitchen/Bar fields and test-only instructions, both production switchesOFF; no routes or bridges paired. Final screenshots notifications-settings-live.jpg and printers-test-only-live.jpg in local task workspace. No physical orders/checks/tests sent to printers. Temporary QA HTML/server removed/stopped, repo clean before this docs entry. Remaining external steps: Mina registration+admin approval, each phone opt-in/lock-screen test, cafe-LAN computer+two distinct printer targets or print-server routing for hardware connection. Do not describe hardware printing or Mina active ownership as completed yet.


### 28.11.2026 — password recovery form
Existing-account recovery links now open a dedicated new-password state inside the login form with confirmation. Recovery blocks both login and direct admin boot until Auth updateUser succeeds; ordinary login/invitations unchanged. No passwords are entered by the agent or logged. VM regression covers mismatch, network retry, cleared fields and original account identity. Local tests/build pass. Recovery email dispatch is handled separately for the user-authorized address.


### 29.11.2026 — notification permission compatibility
Push settings reduced to Notifications + On/Off; no explanation paragraph or test button. Permission request supports callback and Promise APIs, skips request when already granted, distinguishes default from denied, handles synchronous rejection inside try. Regression reproduced callback failure and now passes. Physical Yandex Android permission state remains unverified; do not claim phone delivery fixed solely from local tests.


### 29.11.2026 — inline online ordering
Public SunSea menu online button now activates quantity controls in the existing illustrated catalog, opens selection explanation, then becomes My order. Dialog basket supports quantities, line comments, required international phone and idempotent rp_web_submit online channel without table. Existing table/test QR routes untouched. Read-only live catalog and local browser selection/basket verified; no real order submitted.


### 30.11.2026 — lighter staff backgrounds
Staff builder now encodes the three original mist PNG backgrounds as content-hashed WebP quality85 at unchanged1672x941 resolution. Source originals retained; only generated predecessors removed. Each delivered background is15.6–17.7KB instead of1.61–1.65MB (about99% smaller). Local browser verified all three in wide/narrow previews and login; decode/dimensions/mean RGB error<1.1 checks pass, login and push UI regression tests pass. No auth/order/API/cache behavior changed. This reduces asset transfer, not a measured claim about total phone startup time. User reports notifications now enabled. Printer screenshots confirm kitchen192.168.1.220 and hall192.168.1.200,80mm; cafe computer still unknown.


### 01.12.2026 — native mobile foundation
User requested starting Android/iPhone migration, printers later. Added isolated `_src/mobile` Capacitor9 projects, locally bundled existing staff UI, explicit unconfigured native push/print adapters. Website/runtime/server unchanged. Package test passes42 referenced assets, no remote server.url, PWA SW/push excluded. Android/iOS CLI generation succeeded; no SDK locally, no macOS/signing, no APK/IPA or physical-device QA. Do not distribute as production: native push/APNs/FCM, deep links/auth QA, secure session storage review and print command integration still required. Phones use existing accounts but do not inherit browser session. Native printing must use authoritative per-device jobs, never multiple phones blindly polling a bridge queue.
