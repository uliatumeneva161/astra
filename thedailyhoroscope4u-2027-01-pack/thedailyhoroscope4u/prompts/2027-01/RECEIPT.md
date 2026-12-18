# Квитанция: TheDailyHoroscope4U, январь 2027

Собрано 2026-12-16. Ничего не опубликовано и не отправлено: все файлы лежат в `deliverables/2027-01/`.

## Что сделано

| Что | Файл |
|---|---|
| Страница сайта | `deliverables/2027-01/site/index.html` (рядом: about, privacy, terms, contact, стили, sitemap, robots) |
| Страница зеркала | `deliverables/2027-01/mirror/thedaily4u/january/index.html` |
| Инструкция команде зеркала | `deliverables/2027-01/mirror/README-mirror.md` |
| Newsletter | `deliverables/2027-01/emails/thedaily4u_january.html` и `.txt` |
| Три коротких письма | `deliverables/2027-01/emails/thedaily4u_january_click1_week_card`, `click2_love_weather`, `click3_gentle_roast` (`.html` и `.txt`) |
| Отчёт проверки | `deliverables/2027-01/QA.md` |

Тема месяца: «Your January Soft Start». Кампания в UTM: `january_soft_start`. Адрес зеркала: `https://all-zodiac-signs.com/thedaily4u/january`.

## Проверки

- Валидатор: `Content OK: 31 days, 372 sign readings, 5 card weeks, 5 roast weeks.`
- Браузер (`tools/qa.py`, headless Chromium, все запросы отданы локально): **81 of 81**.
- Небо: `tools/sky.py` (пакет ephem). Времена входа Луны в знаки и четыре фазы совпали с проверенным небом января в `kb-mysticowl/plans/PLAN-2027-01.md` (источник там: cafeastrology.com) с точностью до минуты; вход Солнца в Водолей 20 января расходится на 4 минуты, поэтому на странице для Солнца указана только дата.

| Файл | Байт | SHA-256 |
|---|---|---|
| `site/index.html` | 110976 | `bcbfc0a6fb70303bfc6910c996aa489e8cf9f4e891490565ddcfcaa49aa87e74` |
| `mirror/thedaily4u/january/index.html` | 111642 | `3a94c7be8b85422fcd4e3c9883b77512ab90802532055194e00c6c0274e2fdc4` |
| `emails/thedaily4u_january.html` | 44840 | `e4dcc861a60d102771d6fe51acc737e2adcc791336c59b7ed59e75c9de2f6efa` |
| `emails/thedaily4u_january_click1_week_card.html` | 10589 | `eb072c806aaca9f85eef9a194630f1612d25b0251a0780b9871851d1c2a70e4f` |
| `emails/thedaily4u_january_click2_love_weather.html` | 10652 | `972326bd7e3b06769f4c65ff0387081efe21ef0a66e76b65a96ef6972fe962c2` |
| `emails/thedaily4u_january_click3_gentle_roast.html` | 10594 | `97fbbf6409317ca8c3e16efa5c8a81b8c9f2fa140ffa21d416810cdcfbe0eb92` |

## План отправки (рекомендация, даты выбирает владелец)

| Письмо | Когда | Почему |
|---|---|---|
| Newsletter «Your January soft start is here» | 1 или 2 января | открывает месяц |
| Click 1, Week Card | понедельник 11 января | новая колода открывается по понедельникам |
| Click 2, Love Weather | среда 20 или четверг 21 января | жест недели ссылается на полнолуние во Льве 22 января |
| Click 3, Gentle Roast | пятница 29 января | новая шутка открывается по пятницам |

## Что осталось людям

1. Передать папку `deliverables/2027-01/mirror/` команде all-zodiac-signs.com. Они создают четыре рекламных блока, вписывают номера и публикуют по адресу зеркала.
2. Выложить содержимое `deliverables/2027-01/site/` в корень thedailyhoroscope4u.com.
3. Проверить на телефоне: зеркало отвечает 200 с январским текстом; ссылка `https://thedailyhoroscope4u.com/?utm_mirror=reflect&utm_source=test` показывает страницу и через 3 секунды открывает зеркало.
4. Только после этого ставить письма в расписание. Все ссылки в письмах содержат `utm_mirror=reflect`.

## Не проверено и не решено

- Живые адреса: `thedailyhoroscope4u.com` не удалось открыть (лимит сервиса загрузки страниц), адрес зеркала ещё не опубликован.
- Заполнение рекламы, приём событий в GTM и отображение писем в почтовых клиентах (проверено только в Chromium).
- `privacy.html` и `terms.html` называют себя заглушками, в `contact.html` стоит `{{contact_email}}`. Нужны настоящие тексты и адрес.
- Где хостится сайт и кто его выкладывает.
