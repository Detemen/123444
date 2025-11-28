#!/bin/bash

echo "🔐 LinkLock - Запуск сервісу"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не знайдено. Встанови Node.js 16+ з https://nodejs.org"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Check if dependencies are installed
if [ ! -d "backend/node_modules" ]; then
    echo "📦 Встановлення залежностей..."
    cd backend
    npm install
    cd ..
    echo "✅ Залежності встановлено"
    echo ""
fi

# Create .env if it doesn't exist
if [ ! -f "backend/.env" ]; then
    echo "⚙️  Створення .env файлу..."
    cp backend/.env.example backend/.env
    echo "✅ .env файл створено"
    echo ""
fi

# Create database directory
mkdir -p database

echo "🚀 Запуск сервера..."
echo ""
echo "📱 Відкрий в браузері: http://localhost:3000"
echo "⌨️  Натисни Ctrl+C щоб зупинити сервер"
echo ""

# Start the server
cd backend
npm start
