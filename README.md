# GREEN-API test page

HTML-страница для вызова методов [GREEN-API](https://green-api.com/en/docs/api/):

- `getSettings`
- `getStateInstance`
- `sendMessage`
- `sendFileByUrl`

## Запуск локально

```bash
cd go-task
python3 -m http.server 8080
```

Откройте http://localhost:8080

## Использование

1. Создайте инстанс в [личном кабинете GREEN-API](https://console.green-api.com/).
2. Отсканируйте QR-код и подключите WhatsApp.
3. Введите `idInstance` и `ApiTokenInstance` на странице.
4. Нажимайте кнопки методов — ответ появится в поле **Ответ:** справа.

Для `sendMessage` и `sendFileByUrl` укажите номер в международном формате без `+` (например, `77771234567`). К номеру автоматически добавляется суффикс `@c.us`.

## Публикация на GitHub Pages

1. Создайте репозиторий на GitHub и загрузите файлы проекта.
2. В настройках репозитория: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Страница будет доступна по адресу `https://<username>.github.io/<repo>/`.

## Структура

- `index.html` — разметка по макету из задания
- `styles.css` — оформление
- `app.js` — вызовы API
