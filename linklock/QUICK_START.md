# 🚀 Швидкий старт LinkLock

## Що це?

LinkLock - це сервіс для створення інтерактивних посилань. Твої друзі мусять розгадати челендж щоб побачити контент!

## Запуск за 3 кроки

### 1️⃣ Встановити Node.js

Якщо ще не встановлено: https://nodejs.org (версія 16+)

### 2️⃣ Запустити проект

**Linux/Mac:**
```bash
./START.sh
```

**Windows:**
```bash
cd backend
npm install
npm start
```

### 3️⃣ Відкрити в браузері

Перейди на: **http://localhost:3000**

## Приклади використання

### Створити LinkLock

1. Відкрий http://localhost:3000
2. Введи посилання, наприклад: `https://youtube.com/watch?v=dQw4w9WgXcQ`
3. Обери тип челенджу: **Питання**
4. Питання: `Скільки буде 2+2?`
5. Відповідь: `4`
6. Натисни "Створити LinkLock"
7. Надішли згенероване посилання друзям!

### Розблокувати посилання

1. Отримай LinkLock посилання
2. Введи правильну відповідь
3. Отримай доступ до контенту!

## Структура проекту

```
linklock/
├── backend/          # Node.js сервер
│   ├── src/
│   │   ├── server.js     # Основний файл
│   │   └── database.js   # База даних
│   └── package.json
├── frontend/         # Веб інтерфейс
│   ├── index.html        # Головна сторінка
│   ├── unlock.html       # Сторінка розблокування
│   ├── stats.html        # Статистика
│   ├── style.css         # Стилі
│   └── app.js            # JavaScript
├── database/         # SQLite база
└── README.md         # Документація
```

## Команди

```bash
# Встановити залежності
cd backend && npm install

# Запустити сервер (production)
npm start

# Запустити в режимі розробки (auto-reload)
npm run dev

# Переглянути логи
# Сервер виводить інформацію в консоль
```

## Порти

- **3000** - основний веб-сервер
- База даних: SQLite файл (не потребує окремого порту)

## Що далі?

- Прочитай [повну документацію](README.md)
- Подивись [API документацію](README.md#-api-documentation)
- Створи свій перший LinkLock!

## Проблеми?

### Порт вже зайнятий
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Модулі не знайдено
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### База даних помилки
```bash
rm -rf database/*.db
# Сервер створить нову базу при запуску
```

## Підтримка

Відкрий issue на GitHub або напиши в discussions.

---

**Насолоджуйся створенням вірусних посилань! 🔐**
