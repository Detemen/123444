# 🔐 LinkLock - Вірусний сервіс для інтерактивних посилань

LinkLock - це інноваційний сервіс для створення інтерактивних посилань з челенджами. Твої друзі мають розгадати загадку, відповісти на питання або вирішити задачу щоб отримати доступ до контенту!

## 🚀 Чому LinkLock?

### Вірусне поширення
- 🎮 **Інтерактивність** - Посилання стають грою
- 🔥 **Цікаво ділитися** - Люди хочуть перевірити друзів
- 📱 **Просто використовувати** - Створити LinkLock можна за 30 секунд
- 🎯 **Залучення** - Люди витрачають час на розгадування = більше engagement

### Монетизація
- **Freemium модель**:
  - Безкоштовно: 10 активних links, базова статистика
  - Premium: $4.99/міс - безліміт links, розширена аналітика, custom domains
  - Business: $19.99/міс - API доступ, брендінг, пріоритетна підтримка

- **Додаткові джерела**:
  - Реклама на unlock сторінках (non-intrusive)
  - Партнерські інтеграції з event platforms
  - Продаж шаблонів челенджів

### Use Cases

1. **🎉 Події та запрошення**
   - "Розгадай де буде вечірка"
   - "Відповідь на загадку = адреса івенту"

2. **📚 Освіта**
   - Викладачі ховають матеріали за задачами
   - Геймифікація навчання

3. **🎁 Маркетинг**
   - Brands створюють челенджі для доступу до знижок
   - Інтерактивні рекламні кампанії

4. **👥 HR & Recruiting**
   - Вакансії за челенджами
   - "Розв'яжи щоб дізнатись більше про позицію"

5. **🎭 Розваги**
   - Квести та treasure hunts
   - Загадки для фанатів

## 🛠️ Технології

- **Backend**: Node.js + Express
- **Database**: SQLite (better-sqlite3) - швидко, без зайвих залежностей
- **Frontend**: Vanilla JS - швидкий, легкий, без bloat
- **Стилі**: Custom CSS з градієнтами та анімаціями

## 📦 Встановлення

### Вимоги
- Node.js 16+
- npm або yarn

### Швидкий старт

```bash
# 1. Встановити залежності
cd backend
npm install

# 2. Налаштувати .env
cp .env.example .env

# 3. Запустити сервер
npm start

# 4. Відкрити в браузері
open http://localhost:3000
```

## 🎮 Як використовувати

### Створити LinkLock

1. Перейди на головну сторінку
2. Введи оригінальне посилання (YouTube, website, що завгодно)
3. Обери тип челенджу:
   - ❓ **Питання** - просте текстове питання
   - 🧮 **Математика** - математична задача
   - ✅ **Вибір варіанту** - multiple choice quiz
   - 🤔 **Загадка** - загадка для розгадування
4. Заповни деталі челенджу
5. Натисни "Створити LinkLock"
6. Поділись посиланням з друзями!

### Розблокувати LinkLock

1. Отримай LinkLock посилання від друга
2. Прочитай челендж
3. Введи відповідь
4. Якщо правильно - отримаєш доступ до оригінального посилання!
5. Статистика відображається в реальному часі

## 📊 API Documentation

### Create Link
```http
POST /api/links
Content-Type: application/json

{
  "originalUrl": "https://youtube.com/watch?v=...",
  "challengeType": "question",
  "challengeData": {
    "question": "Як мене звуть?",
    "answer": "Олексій"
  }
}

Response:
{
  "id": "abc12345",
  "shortUrl": "http://localhost:3000/l/abc12345",
  "unlockUrl": "http://localhost:3000/unlock.html?id=abc12345"
}
```

### Get Link Info
```http
GET /api/links/:id

Response:
{
  "id": "abc12345",
  "challengeType": "question",
  "challengeData": {
    "question": "Як мене звуть?"
  },
  "views": 42
}
```

### Unlock Link
```http
POST /api/links/:id/unlock
Content-Type: application/json

{
  "answer": "Олексій",
  "timeSpent": 15
}

Response:
{
  "success": true,
  "originalUrl": "https://youtube.com/watch?v=..."
}
```

### Get Statistics
```http
GET /api/links/:id/stats

Response:
{
  "id": "abc12345",
  "views": 100,
  "successfulUnlocks": 75,
  "totalAttempts": 150,
  "successRate": "50.0",
  "avgUnlockTime": 23.5
}
```

### Leaderboard
```http
GET /api/leaderboard?limit=10

Response: [
  {
    "id": "abc12345",
    "challengeType": "question",
    "views": 1000,
    "unlocks": 750
  }
]
```

## 🎨 Customization

### Додати новий тип челенджу

1. Додай шаблон у `frontend/app.js`:
```javascript
challengeTemplates.myType = `
  <div class="form-group">
    <label>My Challenge</label>
    <input type="text" id="myInput">
  </div>
`;
```

2. Додай логіку перевірки у `backend/src/server.js`:
```javascript
case 'myType':
  isCorrect = customValidation(answer, challengeData);
  break;
```

3. Додай render у `frontend/unlock.js`

## 🚀 Deployment

### Heroku
```bash
heroku create my-linklock
git push heroku main
```

### Docker
```bash
docker build -t linklock .
docker run -p 3000:3000 linklock
```

### Vercel / Netlify
- Frontend як static site
- Backend як serverless functions

## 📈 Roadmap

### v1.0 (MVP) - Готово! ✅
- [x] Базовий функціонал створення links
- [x] 4 типи челенджів
- [x] Статистика та аналітика
- [x] Leaderboard

### v1.1 (Наступний крок)
- [ ] User accounts & authentication
- [ ] Link collections/folders
- [ ] Social sharing buttons
- [ ] Custom themes
- [ ] QR codes для links

### v2.0 (Майбутнє)
- [ ] AI-generated challenges
- [ ] Image/video challenges
- [ ] Multiplayer challenges
- [ ] Mobile app
- [ ] Team/collaborative features
- [ ] Advanced analytics dashboard
- [ ] Integrations (Slack, Discord, Telegram)

## 💡 Ідеї для розвитку

1. **Шаблони челенджів** - готові набори для різних випадків
2. **Branching logic** - різні посилання в залежності від відповіді
3. **Time limits** - обмеження часу на розгадування
4. **Hints system** - підказки за певну ціну
5. **Achievements** - badges за розгадування
6. **Teams/Clans** - командні челенджі
7. **API для розробників** - інтеграція в інші сервіси

## 🤝 Contributing

Pull requests are welcome! Для великих змін спочатку відкрий issue.

## 📝 License

MIT License - вільно використовуй і модифікуй!

## 🎯 Growth Strategy

### Вірусність
1. **Social sharing** - "Я створив челендж, спробуй розгадати!"
2. **Leaderboards** - конкуренція між користувачами
3. **Viral mechanics** - "Створи свій челендж щоб побачити відповідь"
4. **Gamification** - badges, streaks, achievements

### Marketing
1. **Product Hunt** launch
2. **Reddit** - r/InternetIsBeautiful, r/SideProject
3. **Twitter/X** - viral examples
4. **TikTok/Reels** - short demos
5. **Integrations** - Telegram bots, Discord bots

### Retention
1. **Email notifications** - "Someone unlocked your link!"
2. **Weekly digests** - "Your top performing links"
3. **Trends** - "Trending challenge types"
4. **Collections** - save favorite challenges

---

**Зроблено з ❤️ для вірусного поширення**

🌟 Якщо тобі подобається проект - постав зірочку на GitHub!
