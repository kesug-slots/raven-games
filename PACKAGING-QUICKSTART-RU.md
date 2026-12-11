# GoldCoin — Android APK и Windows-приложение через PWABuilder

Используется один опубликованный PWA и один веб-движок игры. Оба пакета генерируются онлайн через PWABuilder; локальная установка Rust, Visual Studio, C++ Build Tools, Android Studio, Node.js и npm не требуется.

## Одна ссылка для обеих платформ

`https://kesug-slots.github.io/raven-games/kesug%20slots.html`

## Android

Папка `packaging/pwabuilder/android/` содержит инструкции и чек-лист. В PWABuilder выбери `Package for stores` → `Android`. Для прямого теста на телефоне скачай APK, если он доступен в пакете. Для Google Play используется AAB. Подробности и ограничение Digital Asset Links — в `packaging/pwabuilder/android/README-PWABUILDER-RU.md`.

## Windows

Папка `packaging/pwabuilder/windows/` содержит инструкцию. В PWABuilder выбери `Package for stores` → `Windows`. Результатом будет MSIX/MSIXBundle, а не `.exe`. Подробности — в `packaging/pwabuilder/windows/README-PWABUILDER-WINDOWS-RU.md`.

## Перед запуском PWABuilder

Сначала опубликуй последние файлы через GitHub Desktop (`Commit to main` → `Push origin`) и проверь канонический URL в браузере. PWABuilder должен прочитать уже опубликованный HTTPS-сайт; локальные файлы на ПК он не видит.

## Что содержится в этом архиве

Архив включает PWA-проект GoldCoin и руководства по упаковке. **Готовых APK/AAB/MSIX в нём нет** — их создаёт PWABuilder из опубликованного URL после анализа. Текущий архив не добавляет Rust/Tauri и не требует установки крупных средств разработки.
