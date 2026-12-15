---
name: figma-work
description: Use before any Figma read or edit task: pick figma-console-mcp (local, no limits) first, else ask the user how to proceed.
---

# Работа с Figma

## 1. Сначала figma-console-mcp
Предпочтительный путь: локальный `figma-console-mcp@latest` (southleft/figma-console-mcp). Работает через плагин в Figma Desktop и Plugin API, лимитов на вызовы нет. Есть `figma_execute` (произвольный код Plugin API) и работа с переменными.

Проверка, что он доступен:
- Среди инструментов есть `figma-console` / `figma_*`. Если нет, но работа идёт на маке пользователя (Remote Control), проверь `claude mcp list`.
- Вызови проверку статуса (`figma_get_status` с `probe: true`). Нужен статус connected и подключённый плагин.

Как это устроено (чтобы объяснить пользователю):
- `claude mcp add` только пишет конфиг. Это stdio-сервер: его запускает сессия Claude Code и гасит при её закрытии. Отдельной команды start нет.
- Пока сессия открыта, сервер слушает WebSocket на 127.0.0.1:9223–9232. Плагин в Figma перебирает эти порты. Если плагин пишет «Looking for…», значит сессии нет: открыть её и нажать Try again.
- Одновременно должна быть только одна локальная сессия с figma-console, иначе плагин может подключиться не к той.
- Файлы плагина (`~/.figma-console-mcp/plugin/manifest.json`) появляются после первого запуска сервера. Импорт: Plugins → Development → Import plugin from manifest (⌘⇧G для скрытой папки).
- Токен передаётся только через `-e FIGMA_ACCESS_TOKEN=figd_…` в `claude mcp add`, из `.env` сервер его не читает. `.env` должен быть в `.gitignore`.

Установка:
1. Node 18+ и Figma Desktop.
2. Personal access token в Figma (Settings → Security), только чтение.
3. `claude mcp add figma-console -s user -e FIGMA_ACCESS_TOKEN=figd_… -- npx -y figma-console-mcp@latest`
4. Запустить сессию `claude`, импортировать плагин, открыть файл, запустить плагин.

## 2. Если figma-console недоступен
Не начинай работу молча. Спроси пользователя, что делать:
- Установить figma-console-mcp (шаги выше, около 10 минут). Рекомендуемый вариант.
- Использовать официальный Figma MCP. На бесплатном плане Starter около 20 вызовов в месяц. Если остаток лимита можно узнать, укажи его; если нельзя, просто предупреди о лимите, без цифры.

REST API с токеном из `.env` на плане Starter почти не годится: после нескольких запросов блок на ~5 суток (`Retry-After`). Не использовать в скриптах.

## 3. Правила при правках
- В этом репо Figma только читаем. Ничего в Figma не меняем.
- Перед правкой прочитай файл и не трогай чужие правки. Если что-то выглядит изменённым пользователем, спроси.
- Если пользователь говорит «стоп», сразу остановись и откати только свои изменения.
- После правок сверяй скриншотом. Откат доступен через File → Show version history.

## 4. Подводные камни figma-console
- `figma_execute` не возвращает `Symbol` (`figma.mixed`) и вызывает `figma.getNodeByIdAsync`, а не `getNodeById` (documentAccess: dynamic-page).
- Экспорт картинок: `figma_export_assets` (toolset `assets`, включить `figma_enable_toolsets`), для вложенных инстансов id вида `I14:41;27:268`.
