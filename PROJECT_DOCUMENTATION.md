# TaskFlow Project Documentation

## 1. Назначение системы

TaskFlow — персональное клиент-серверное веб-приложение для управления задачами.

Система позволяет пользователю:
- регистрироваться и входить в систему;
- работать только со своими данными;
- создавать, редактировать, просматривать и удалять задачи;
- создавать, редактировать и удалять категории;
- фильтровать задачи по статусу и категории;
- сортировать задачи по дате создания и дедлайну;
- просматривать задачи постранично;
- работать через SPA-интерфейс для desktop и mobile.

Технологический стек:
- backend: NestJS, Prisma, PostgreSQL, JWT, Jest;
- frontend: React, Vite, React Query, Axios, TailwindCSS, shadcn/ui, Vitest.

---

## 2. Архитектура системы

### 2.1 Высокоуровневая схема

- Frontend SPA работает в браузере пользователя.
- Frontend обращается к REST API backend.
- Backend реализует бизнес-логику и валидацию.
- Доступ к данным выполняется через Prisma.
- Хранение данных выполняется в PostgreSQL.

### 2.2 Принцип слоев

Backend:
- `Controller` принимает HTTP-запрос и возвращает ответ вида `{ data: ... }`.
- `Service` содержит бизнес-логику.
- `PrismaService` работает с БД.

Frontend:
- `pages` содержат экранную композицию;
- `features` содержат React Query hooks;
- `entities` содержат API-функции и типы;
- `shared` содержит HTTP-клиент, UI-примитивы и утилиты.

---

## 3. UML-диаграммы

### 3.1 Диаграмма классов: доменная модель и backend-модули

```plantuml
@startuml
hide circle
skinparam classAttributeIconSize 0

enum TaskStatus {
  active
  completed
}

enum TaskPriority {
  low
  medium
  high
}

class User {
  +id: string
  +email: string
  +passwordHash: string
  +refreshTokenHash: string?
  +createdAt: DateTime
  +updatedAt: DateTime
}

class Category {
  +id: string
  +name: string
  +userId: string
  +createdAt: DateTime
  +updatedAt: DateTime
}

class Task {
  +id: string
  +title: string
  +status: TaskStatus
  +priority: TaskPriority
  +deadline: DateTime?
  +userId: string
  +categoryId: string?
  +createdAt: DateTime
  +updatedAt: DateTime
}

class AuthController
class AuthService
class CategoriesController
class CategoriesService
class TasksController
class TasksService
class PrismaService

User "1" -- "0..*" Category
User "1" -- "0..*" Task
Category "1" -- "0..*" Task

AuthController --> AuthService
CategoriesController --> CategoriesService
TasksController --> TasksService

AuthService --> PrismaService
CategoriesService --> PrismaService
TasksService --> PrismaService
@enduml
```

### 3.2 Диаграмма классов: frontend-архитектура

```plantuml
@startuml
hide circle
skinparam classAttributeIconSize 0

class AppRouter
class ProtectedRoute
class AuthProvider
class AppShell
class LoginPage
class RegisterPage
class TasksPage
class CategoriesPage
class HttpClient
class TaskApi
class CategoryApi
class AuthApi
class TaskHooks
class CategoryHooks

AppRouter --> ProtectedRoute
AppRouter --> AppShell
AppRouter --> LoginPage
AppRouter --> RegisterPage
AppRouter --> TasksPage
AppRouter --> CategoriesPage

AuthProvider --> AuthApi
AuthProvider --> HttpClient

TasksPage --> TaskHooks
CategoriesPage --> CategoryHooks

TaskHooks --> TaskApi
CategoryHooks --> CategoryApi
AuthApi --> HttpClient
TaskApi --> HttpClient
CategoryApi --> HttpClient
@enduml
```

### 3.3 Диаграмма последовательностей: вход в систему

```plantuml
@startuml
actor User
participant "LoginPage" as LoginPage
participant "AuthProvider" as AuthProvider
participant "AuthApi" as AuthApi
participant "HttpClient" as HttpClient
participant "AuthController" as AuthController
participant "AuthService" as AuthService
database "PostgreSQL" as DB

User -> LoginPage: вводит email/password\nнажимает "Войти"
LoginPage -> AuthProvider: login(credentials)
AuthProvider -> AuthApi: login(credentials)
AuthApi -> HttpClient: POST /auth/login
HttpClient -> AuthController: HTTP request
AuthController -> AuthService: login(dto)
AuthService -> DB: найти пользователя\nпроверить пароль\nсохранить refresh hash
AuthService --> AuthController: user + accessToken + refreshToken
AuthController --> HttpClient: { data: session }
HttpClient --> AuthApi: response
AuthApi --> AuthProvider: session
AuthProvider -> AuthProvider: сохранить токены в localStorage\nсохранить user в state
AuthProvider --> LoginPage: success
LoginPage -> User: redirect на /tasks
@enduml
```

### 3.4 Диаграмма последовательностей: загрузка списка задач

```plantuml
@startuml
actor User
participant "TasksPage" as TasksPage
participant "TaskHooks" as TaskHooks
participant "TaskApi" as TaskApi
participant "HttpClient" as HttpClient
participant "TasksController" as TasksController
participant "TasksService" as TasksService
database "PostgreSQL" as DB

User -> TasksPage: открывает экран задач\nили меняет фильтр/сортировку/страницу
TasksPage -> TaskHooks: useTasks(filters)
TaskHooks -> TaskApi: getTasks(filters)
TaskApi -> HttpClient: GET /tasks?page=...&status=...&sortBy=...
HttpClient -> TasksController: HTTP request + Bearer token
TasksController -> TasksService: list(userId, query)
TasksService -> DB: findMany + count
TasksService --> TasksController: paginated result
TasksController --> HttpClient: { data: items, page, totalPages, ... }
HttpClient --> TaskApi: response
TaskApi --> TaskHooks: TaskListResponse
TaskHooks --> TasksPage: query data
TasksPage -> User: обновленный список задач
@enduml
```

---

## 4. Инструкция новому программисту

### 4.1 Что нужно понять в первую очередь

Перед началом работы:
1. Прочитать `AGENTS.md`.
2. Прочитать `README.md`.
3. Понять разделение на два независимых приложения:
   - `backend`
   - `frontend`
4. Понять базовые доменные сущности:
   - `User`
   - `Category`
   - `Task`

### 4.2 Где что находится

Backend:
- `backend/src/auth` — регистрация, вход, refresh, logout, me;
- `backend/src/categories` — CRUD категорий;
- `backend/src/tasks` — CRUD задач, фильтры, сортировка, пагинация;
- `backend/src/common` — guard, decorator, интерфейсы, утилиты;
- `backend/src/prisma` — `PrismaService`;
- `backend/prisma/schema.prisma` — схема БД;
- `backend/test` — backend-тесты.

Frontend:
- `frontend/src/app` — роутинг и провайдеры;
- `frontend/src/pages` — экранные компоненты;
- `frontend/src/features` — React Query hooks;
- `frontend/src/entities` — API-запросы и типы;
- `frontend/src/shared/api` — Axios client и query client;
- `frontend/src/shared/ui` — UI-компоненты;
- `frontend/src/test` — test setup.

### 4.3 Как добавлять новую функциональность

Если новая функциональность затрагивает backend:
1. Добавить или обновить DTO.
2. Добавить или обновить метод в `Service`.
3. Добавить или обновить endpoint в `Controller`.
4. Добавить или обновить unit/controller tests.

Если новая функциональность затрагивает frontend:
1. Добавить или обновить API-функцию в `entities`.
2. Добавить или обновить React Query hook в `features`.
3. Обновить экран в `pages`.
4. Добавить или обновить UI tests.

---

## 5. Настройка окружения, сборка, конфигурация и запуск

### 5.1 Требования

- Node.js
- npm
- PostgreSQL

### 5.2 Установка зависимостей

Backend:

```bash
cd backend
npm install
```

Frontend:

```bash
cd frontend
npm install
```

### 5.3 Настройка backend

Создать `backend/.env` на основе `backend/.env.example`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow?schema=public"
PORT=3001
JWT_ACCESS_SECRET="taskflow-access-secret"
JWT_REFRESH_SECRET="taskflow-refresh-secret"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
```

Сгенерировать Prisma client:

```bash
cd backend
npx prisma generate
```

Применить миграции:

```bash
cd backend
npx prisma migrate dev --name init
```

### 5.4 Настройка frontend

Создать `frontend/.env` на основе `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:3001/api
```

### 5.5 Запуск

Backend:

```bash
cd backend
npm run start:dev
```

Frontend:

```bash
cd frontend
npm run dev
```

### 5.6 Сборка

Backend:

```bash
cd backend
npm run build
```

Frontend:

```bash
cd frontend
npm run build
```

---

## 6. Особенности работы с Git

### 6.1 Принятая стратегия

Для проекта рекомендуется GitFlow-подобная стратегия:
- `main` — стабильная ветка;
- `develop` — интеграционная ветка;
- `feature/*` — разработка функциональности;
- `test/*` — отдельные тестовые/стабилизационные доработки;
- `hotfix/*` — срочные исправления.

### 6.2 Рекомендуемый процесс

1. Создать ветку от `develop`.
2. Делать маленькие логические коммиты.
3. Открывать Pull Request в `develop`.
4. Пройти code review.
5. После одобрения — merge без смешивания несвязанных задач.

### 6.3 Правила code review

На review проверяются:
- корректность архитектуры;
- соблюдение user isolation;
- отсутствие логики в контроллерах;
- корректность DTO и валидации;
- отсутствие `any`;
- наличие тестов на измененное поведение;
- отсутствие лишних зависимостей и unrelated changes.

### 6.4 Фактическое разбиение проекта по коммитам

Локально проект разложен на ветке `develop` по следующим логическим коммитам:

1. `feature(backend): foundation, prisma and auth`
   - `backend/.env.example`
   - `backend/.eslintrc.cjs`
   - `backend/.gitignore`
   - `backend/jest.config.ts`
   - `backend/package.json`
   - `backend/package-lock.json`
   - `backend/tsconfig*.json`
   - `backend/prisma/**`
   - `backend/src/main.ts`
   - `backend/src/app.controller.ts`
   - `backend/src/app.module.ts`
   - `backend/src/prisma/**`
   - `backend/src/auth/**`
   - `backend/src/common/decorators/**`
   - `backend/src/common/guards/**`
   - `backend/src/common/interfaces/**`

2. `feature(backend): categories and tasks modules`
   - `backend/src/categories/**`
   - `backend/src/tasks/**`
   - `backend/src/common/utils/date-only.ts`

3. `test(backend): service and controller coverage`
   - `backend/test/**`

4. `feature(frontend): foundation, auth and shared ui`
   - `frontend/.env.example`
   - `frontend/.eslintrc.cjs`
   - `frontend/.gitignore`
   - `frontend/eslint.config.js`
   - `frontend/index.html`
   - `frontend/package.json`
   - `frontend/package-lock.json`
   - `frontend/postcss.config.mjs`
   - `frontend/tsconfig.json`
   - `frontend/vite.config.ts`
   - `frontend/src/main.tsx`
   - `frontend/src/styles.css`
   - `frontend/src/app/providers/**`
   - `frontend/src/app/router/app-router.tsx`
   - `frontend/src/app/router/protected-route.tsx`
   - `frontend/src/entities/auth/**`
   - `frontend/src/pages/auth/**`
   - `frontend/src/pages/login/login-page.tsx`
   - `frontend/src/pages/register/register-page.tsx`
   - `frontend/src/shared/api/http.ts`
   - `frontend/src/shared/api/query-client.ts`
   - `frontend/src/shared/lib/cn.ts`
   - `frontend/src/shared/lib/config.ts`
   - `frontend/src/shared/ui/**`

5. `feature(frontend): tasks and categories flows`
   - `frontend/src/entities/category/**`
   - `frontend/src/entities/task/**`
   - `frontend/src/features/categories/**`
   - `frontend/src/features/tasks/**`
   - `frontend/src/pages/categories/categories-page.tsx`
   - `frontend/src/pages/tasks/tasks-page.tsx`
   - `frontend/src/shared/lib/date.ts`

6. `test(frontend): ui and http coverage`
   - `frontend/src/app/router/protected-route.spec.tsx`
   - `frontend/src/shared/api/http.spec.ts`
   - `frontend/src/pages/login/login-page.spec.tsx`
   - `frontend/src/pages/register/register-page.spec.tsx`
   - `frontend/src/pages/categories/categories-page.spec.tsx`
   - `frontend/src/pages/tasks/tasks-page.spec.tsx`
   - `frontend/src/test/setup.ts`

7. `docs(project): architecture and process documentation`
   - `README.md`
   - `PROJECT_DOCUMENTATION.md`

Если понадобится строгая GitFlow-ветвизация с merge commit-историей, эти же группы можно вынести в отдельные `feature/*` и `test/*` ветки и затем влить в `develop` через Pull Request.

---

## 7. Соглашение о кодировании

### 7.1 Общие правила

- Используется TypeScript strict.
- `any` не использовать.
- Имена файлов — `kebab-case`.
- Имена React-компонентов, DTO, классов, типов — `PascalCase`.
- Имена функций и переменных — `camelCase`.

### 7.2 Backend

- Архитектура: `Controller -> Service -> Prisma`.
- Контроллеры остаются тонкими.
- Бизнес-логика живет только в сервисах.
- Для входных данных использовать DTO + `class-validator` + `class-transformer`.
- Использовать стандартные NestJS exceptions.
- API-ответ должен иметь форму:

```ts
{ data: ... }
```

### 7.3 Frontend

- Только функциональные компоненты и hooks.
- Серверное состояние — через React Query.
- Не дублировать серверные данные в `useState`, если это не UI-only state.
- HTTP-запросы — через общий Axios client.
- UI — TailwindCSS + shadcn/ui primitives.
- Для асинхронных экранов обязательно обрабатывать:
  - loading
  - error
  - empty state

### 7.4 Комментарии

- Комментировать только неочевидные решения.
- Не писать комментарии, которые повторяют очевидный код.

---

## 8. Работа с трекером задач

В репозитории не зафиксирован конкретный инструмент трекинга, поэтому проектная инструкция предполагает использование GitHub Issues, YouTrack, Jira или аналогичной Kanban-доски с одинаковым процессом.

### 8.1 Рекомендуемые статусы

- `Backlog`
- `To Do`
- `In Progress`
- `In Review`
- `Testing`
- `Done`

### 8.2 Рекомендуемые типы задач

- `feature`
- `bug`
- `test`
- `docs`
- `refactor`

### 8.3 Рекомендуемые поля карточки

В задаче должны быть:
- краткий заголовок;
- описание проблемы/цели;
- критерии приемки;
- затронутые области:
  - backend
  - frontend
  - db
  - tests
  - docs

### 8.4 Рекомендуемый workflow

1. Аналитик или разработчик создает задачу.
2. Задача получает acceptance criteria.
3. Разработчик переводит задачу в `In Progress`.
4. После реализации задача переводится в `In Review`.
5. После code review и ручной проверки — в `Testing`.
6. После подтверждения результата — в `Done`.

---

## 9. Процесс тестирования

### 9.1 Backend

Стек:
- Jest
- `@nestjs/testing`

Команда запуска:

```bash
cd backend
npm test
```

Дополнительно:

```bash
npm run test:watch
npm run typecheck
npm run lint
```

Текущий объем:
- `9` test suites
- `34` tests

Распределение:
- `app.module.spec.ts` — `1`
- `prisma.service.spec.ts` — `1`
- `dto-validation.spec.ts` — `4`
- `auth.service.spec.ts` — `7`
- `auth.controller.spec.ts` — `3`
- `categories.service.spec.ts` — `6`
- `categories.controller.spec.ts` — `2`
- `tasks.service.spec.ts` — `8`
- `tasks.controller.spec.ts` — `2`

Что покрывается:
- регистрация, login, refresh, logout;
- DTO validation;
- user isolation;
- CRUD категорий;
- CRUD задач;
- фильтрация, пагинация и сортировка задач;
- contract behavior контроллеров.

### 9.2 Frontend

Стек:
- Vitest
- React Testing Library
- `@testing-library/user-event`
- jsdom

Команда запуска:

```bash
cd frontend
npm test
```

Дополнительно:

```bash
npm run test:watch
npm run typecheck
npm run lint
```

Текущий объем:
- `6` test suites
- `18` tests

Распределение:
- `protected-route.spec.tsx` — `2`
- `http.spec.ts` — `2`
- `login-page.spec.tsx` — `3`
- `register-page.spec.tsx` — `3`
- `categories-page.spec.tsx` — `4`
- `tasks-page.spec.tsx` — `4`

Что покрывается:
- login/register forms;
- ошибки auth-экранов;
- protected routing;
- refresh flow в HTTP client;
- основные CRUD-сценарии категорий;
- основные CRUD-сценарии задач;
- фильтры, сортировка и пагинация на задачах.

### 9.3 Практика тестирования

При изменении логики:
- backend-изменения должны сопровождаться backend unit/controller tests;
- frontend-изменения должны сопровождаться обновлением UI behavior tests;
- перед завершением задачи должны быть зелеными:
  - `typecheck`
  - `lint`
  - `test`

---

## 10. Краткая памятка разработчику

Перед сдачей задачи проверь:
1. Архитектурные правила не нарушены.
2. Backend и frontend работают с согласованными контрактами.
3. README и документация обновлены.
4. Нет лишних файлов и несвязанных изменений.
5. Пройдены тесты, линтер и typecheck.
