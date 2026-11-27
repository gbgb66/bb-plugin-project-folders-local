# Проекты и разделы · Олимп

Наша независимая версия Projects & Sections для BB. Репозиторий и выпуски
поддерживаем в аккаунте [gbgb66](https://github.com/gbgb66/bb-plugin-project-folders-local).
Текущая версия — **0.7.4**, проверена с **BB 0.50.1 / SDK 0.6.157**.

## Что работает

- Дерево проектов, папок и чатов; группы «Олимп», «ТРОСТИЛЕН» и любые свои.
- Значки богов, цветные статусы работы и меню действий с чатами.
- Дочерние чаты под родителем: сворачивание, счётчик и сохранение состояния.
  Новые ветки свёрнуты; открытие дочернего чата раскрывает его родителей.
  Работающий потомок сохраняет индикатор у свёрнутой ветки.
- Разделы с рабочими папками, правилами AGENTS.md и настройками новых чатов.
- Архивирование, восстановление и экспорт данных плагина.

## Установленная версия

Постоянная рабочая папка: `/Users/iv/bb/plugins/bb-plugin-project-folders-local`.
ID плагина: `project-folders-local`. Команды остались прежними:

```sh
bb project-folders list --json
bb project-folders project-groups --json
bb plugin logs project-folders-local -n 30
```

База находится отдельно от кода:
`/Users/iv/.bb/plugins/project-folders-local/data.db`.
Исходный плагин `project-folders` отключён; его данные сохранены.

## Новая установка

Для новой машины с BB и доступом к нашему приватному репозиторию:

```sh
git clone https://github.com/gbgb66/bb-plugin-project-folders-local.git
cd bb-plugin-project-folders-local
npm ci
npm run check
bb plugin install path:.
bb settings ui set sidebar.threadListProvider project-folders-local/tree
bb settings ui set sidebar.navigationProvider project-folders-local/compact-navigation
```

На существующей машине не удаляйте плагин для обновления: правила
обновления и отката находятся в [MAINTENANCE.md](MAINTENANCE.md).

## Разработка и выпуски

```sh
npm run check
```

Команда проверяет типы, все тесты, сборку и собранные артефакты.
Плагин загружается из нашей локальной папки; изменения прежних авторов
автоматически не устанавливаются. Рабочая версия зависит от BB и его SDK,
но не от доступности или новых выпусков исходного репозитория.

[Обслуживание и откат](MAINTENANCE.md) ·
[Исправление совместимости](LOCAL_COMPATIBILITY.md) ·
[Архитектура](docs/architecture.md) ·
[API](docs/api.md) ·
[Подробное историческое руководство](README.ru.md)

## Происхождение и лицензия

Основано на версии 0.6.45 из
[gbgb66/bb-plugin-project-folders](https://github.com/gbgb66/bb-plugin-project-folders),
исходный автор — Kirill Vechkasov
([VKirill](https://github.com/VKirill/bb-plugin-project-folders)).
Сохранены история, [MIT лицензия](LICENSE) и [уведомления о зависимостях](THIRD_PARTY_NOTICES.md).
