# 📋 Task Management Application

Full-Stack приложение для управления задачами с Kanban-доской, drag & drop и real-time обновлениями.

## 🚀 Быстрый запуск

```bash
# 1. Запустить Docker контейнеры
docker-compose up -d

# 2. Применить миграции базы данных
docker-compose exec server npx prisma migrate dev --name init

# 3. Открыть приложение
# 👉 http://localhost:3000
```

## 🌐 Адреса

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001/api
- **Health Check**: http://localhost:5001/health
- **Database**: localhost:5432

> **📌 Важно**: Используется порт **5001** вместо 5000, так как на macOS порт 5000 обычно занят AirPlay Receiver.

## 🛠️ Технологии

### Backend

- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- JWT Authentication
- Socket.io (real-time)

### Frontend

- React 18 + Vite + TypeScript
- Tailwind CSS
- React Query + Zustand
- dnd-kit (drag & drop)
- Socket.io Client

## ⚙️ Локальный запуск (без Docker)

### Backend

```bash
cd server
npm install

# Создать .env с портом 5001
echo "PORT=5001" >> .env
echo "DATABASE_URL=postgresql://postgres:postgres@localhost:5432/taskmanagement" >> .env
echo "JWT_SECRET=your-secret-key" >> .env

npx prisma migrate dev
npm run dev
# Запустится на http://localhost:5001
```

### Frontend

```bash
cd client
npm install
npm run dev
# Запустится на http://localhost:5173
```

## 📚 Структура проекта

```
task-managment/
├── client/              # React Frontend
│   ├── src/
│   │   ├── api/        # API сервисы
│   │   ├── components/ # React компоненты
│   │   ├── pages/      # Страницы
│   │   ├── lib/        # Axios, Socket.io
│   │   └── store/      # Zustand store
│   └── Dockerfile
│
├── server/              # Node.js Backend
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── index.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── Dockerfile
│
└── docker-compose.yml
```

## 🔑 API Endpoints

### Authentication

- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход
- `GET /api/auth/me` - Текущий пользователь
- `PUT /api/auth/profile` - Обновить профиль (с загрузкой аватара)

### Projects

- `GET /api/projects` - Список проектов
- `POST /api/projects` - Создать проект
- `GET /api/projects/:id` - Получить проект
- `PUT /api/projects/:id` - Обновить проект
- `DELETE /api/projects/:id` - Удалить проект

### Tasks

- `GET /api/tasks/project/:projectId` - Задачи проекта
- `POST /api/tasks` - Создать задачу
- `PUT /api/tasks/:id` - Обновить задачу
- `DELETE /api/tasks/:id` - Удалить задачу
- `PATCH /api/tasks/:id/move` - Переместить задачу (drag & drop)

## 🗄️ База данных

### Модели

- **User** - Пользователи (email, password, name, avatar)
- **Project** - Проекты (title, description, owner)
- **Column** - Колонки Kanban (To Do, In Progress, Done)
- **Task** - Задачи (title, description, priority, dueDate, assignee)
- **ProjectMember** - Участники проектов (role)

### Prisma команды

```bash
# Создать миграцию
npx prisma migrate dev --name migration_name

# Применить миграции
npx prisma migrate deploy

# Prisma Studio (GUI)
npx prisma studio

# Сгенерировать клиент
npx prisma generate
```

## 🔧 Полезные команды

```bash
# Docker
docker-compose ps                    # Статус контейнеров
docker-compose logs -f               # Логи
docker-compose restart               # Перезапустить
docker-compose down                  # Остановить
docker system prune -a --volumes     # Очистить Docker

# Prisma
docker-compose exec server npx prisma studio
docker-compose exec server npx prisma migrate dev
```

## ⚠️ Troubleshooting

### Порт занят

```bash
# Проект использует порт 5001 чтобы избежать конфликта с macOS AirPlay (порт 5000)
# Если 5001 тоже занят:
lsof -ti:5001 | xargs kill -9
docker-compose up -d
```

### Docker: No space left on device

```bash
docker system prune -a --volumes
```

### Контейнер постоянно перезапускается

```bash
# Посмотреть логи
docker-compose logs server

# Часто помогает: пересобрать
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Ошибка Prisma / OpenSSL

Уже исправлено в Dockerfile - установлен OpenSSL для Alpine Linux.

### CORS ошибки

Проверьте, что frontend обращается к правильному URL:

- Docker: `http://localhost:3000` → `http://localhost:5001/api`
- Local dev: `http://localhost:5173` → `http://localhost:5001/api`

## 🎨 Основной функционал

✅ JWT аутентификация  
✅ CRUD проектов  
✅ Kanban доска с тремя колонками  
✅ CRUD задач  
✅ Drag & Drop между колонками  
✅ Real-time обновления (Socket.io)  
✅ Приоритеты задач (Low, Medium, High, Urgent)  
✅ Назначение исполнителей  
✅ Сроки выполнения  
✅ Загрузка аватаров  
✅ Адаптивный дизайн

## 🔒 Безопасность

- Bcrypt для паролей
- JWT токены (7 дней TTL)
- Helmet.js для HTTP headers
- CORS настройки
- Rate limiting (100 req/15 min)
- Input validation (express-validator)
- SQL injection защита (Prisma ORM)

## 📄 Лицензия

MIT License

---

**Готово!** Откройте http://localhost:3000 и начните работу! 🎉
