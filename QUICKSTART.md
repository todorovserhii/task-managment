# 🚀 Быстрый старт

## Docker (1 минута)

```bash
docker-compose up -d
docker-compose exec server npx prisma migrate dev --name init
```

Откройте: http://localhost:3000

## Локальный запуск

### 1. Backend

```bash
cd server
npm install

# Создать .env
cat > .env << EOF
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskmanagement"
JWT_SECRET=your-secret-key
PORT=5001
CLIENT_URL=http://localhost:5173
EOF

# База данных
createdb taskmanagement
npx prisma migrate dev
npx prisma generate

# Запуск
npm run dev
```

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Откройте: http://localhost:5173

## Порты

| Сервис     | Порт                         | URL                       |
| ---------- | ---------------------------- | ------------------------- |
| Frontend   | 3000 (Docker) / 5173 (Local) | http://localhost:3000     |
| Backend    | 5001                         | http://localhost:5001/api |
| PostgreSQL | 5432                         | localhost:5432            |

> **💡 Примечание**: Используется порт **5001**, так как 5000 обычно занят AirPlay на macOS.

## ⚠️ Проблемы

**Порт занят?**

```bash
# Проект использует 5001 вместо 5000 (конфликт с macOS AirPlay)
# Если 5001 занят: lsof -ti:5001 | xargs kill -9
```

**Docker нет места?**

```bash
docker system prune -a --volumes
```

**Логи:**

```bash
docker-compose logs -f
```
