# AnyTask - System Architecture

## 1. Overview

AnyTask is a mobile task marketplace where users can post tasks (online or real-world), browse and claim tasks, negotiate payments, execute work, and leave reviews. The system uses a client-server architecture with real-time capabilities for messaging and notifications.

## 2. Tech Stack

### Frontend
- **Framework**: React Native with Expo (managed workflow)
- **Language**: TypeScript
- **State Management**: Zustand
- **Navigation**: React Navigation v6
- **HTTP Client**: Axios
- **Real-time**: Socket.IO client
- **Forms**: React Hook Form + Zod validation

### Backend
- **Runtime**: Node.js 20 LTS
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL 16
- **Cache**: Redis (sessions, rate limiting, real-time pub/sub)
- **Real-time**: Socket.IO
- **Authentication**: JWT (access + refresh tokens)
- **File Storage**: AWS S3 (or compatible)
- **API Style**: REST with JSON

### Infrastructure
- **Containerization**: Docker + Docker Compose (development)
- **CI/CD**: GitHub Actions
- **Hosting**: AWS (ECS for backend, RDS for PostgreSQL, ElastiCache for Redis, S3 for files)

## 3. Database Schema

### Entity Relationship Summary

```
User 1--* Task (as poster)
User 1--* Bid (as executor)
Task 1--* Bid
Task 1--1 Payment
Task 1--* Message (via conversation)
User 1--* Review (as reviewer and reviewee)
Task 1--* Review
User 1--* Notification
```

### Core Tables

#### users
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| email | VARCHAR(255) | Unique, indexed |
| password_hash | VARCHAR(255) | bcrypt hashed |
| full_name | VARCHAR(100) | |
| avatar_url | VARCHAR(500) | Nullable |
| bio | TEXT | Nullable |
| phone | VARCHAR(20) | Nullable |
| rating_avg | DECIMAL(3,2) | Default 0.00, computed |
| rating_count | INT | Default 0 |
| is_verified | BOOLEAN | Default false |
| created_at | TIMESTAMP | Default now() |
| updated_at | TIMESTAMP | Auto-updated |

#### tasks
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| poster_id | UUID | FK -> users.id |
| executor_id | UUID | FK -> users.id, nullable (set when assigned) |
| title | VARCHAR(200) | |
| description | TEXT | |
| category | ENUM | See TaskCategory |
| type | ENUM | 'online' or 'in_person' |
| status | ENUM | See TaskStatus |
| budget_min | DECIMAL(10,2) | |
| budget_max | DECIMAL(10,2) | |
| final_price | DECIMAL(10,2) | Nullable, set after negotiation |
| location_lat | DECIMAL(10,8) | Nullable, for in_person tasks |
| location_lng | DECIMAL(11,8) | Nullable |
| location_address | VARCHAR(500) | Nullable |
| deadline | TIMESTAMP | Nullable |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**TaskStatus enum**: `open`, `assigned`, `in_progress`, `in_review`, `completed`, `cancelled`

**TaskCategory enum**: `coding`, `design`, `writing`, `delivery`, `cleaning`, `moving`, `errands`, `tutoring`, `repair`, `other`

#### bids
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| task_id | UUID | FK -> tasks.id |
| bidder_id | UUID | FK -> users.id |
| amount | DECIMAL(10,2) | Proposed price |
| message | TEXT | Cover letter / proposal |
| status | ENUM | 'pending', 'accepted', 'rejected', 'withdrawn' |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**Unique constraint**: (task_id, bidder_id) - one bid per user per task.

#### messages
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| task_id | UUID | FK -> tasks.id |
| sender_id | UUID | FK -> users.id |
| receiver_id | UUID | FK -> users.id |
| content | TEXT | |
| is_read | BOOLEAN | Default false |
| created_at | TIMESTAMP | |

Indexed on (task_id, created_at) for conversation retrieval.

#### payments
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| task_id | UUID | FK -> tasks.id, unique |
| payer_id | UUID | FK -> users.id (poster) |
| payee_id | UUID | FK -> users.id (executor) |
| amount | DECIMAL(10,2) | |
| platform_fee | DECIMAL(10,2) | 10% of amount |
| status | ENUM | 'pending', 'held', 'released', 'refunded' |
| stripe_payment_id | VARCHAR(255) | Nullable |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

#### reviews
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| task_id | UUID | FK -> tasks.id |
| reviewer_id | UUID | FK -> users.id |
| reviewee_id | UUID | FK -> users.id |
| rating | INT | 1-5 |
| comment | TEXT | Nullable |
| created_at | TIMESTAMP | |

**Unique constraint**: (task_id, reviewer_id) - one review per user per task.

#### notifications
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| user_id | UUID | FK -> users.id |
| type | ENUM | 'bid_received', 'bid_accepted', 'message', 'task_completed', 'payment', 'review' |
| title | VARCHAR(200) | |
| body | TEXT | |
| data | JSONB | Flexible metadata |
| is_read | BOOLEAN | Default false |
| created_at | TIMESTAMP | |

## 4. API Design

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login, returns JWT pair |
| POST | /api/auth/refresh | Refresh access token |
| POST | /api/auth/logout | Invalidate refresh token |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/me | Get current user profile |
| PUT | /api/users/me | Update profile |
| GET | /api/users/:id | Get public user profile |
| GET | /api/users/:id/reviews | Get reviews for a user |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks | Create a new task |
| GET | /api/tasks | List/search tasks (with filters, pagination) |
| GET | /api/tasks/:id | Get task details |
| PUT | /api/tasks/:id | Update task (poster only) |
| PATCH | /api/tasks/:id/status | Update task status |
| DELETE | /api/tasks/:id | Cancel/delete task (poster only) |
| GET | /api/tasks/my/posted | Tasks I posted |
| GET | /api/tasks/my/assigned | Tasks assigned to me |

### Bids
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks/:id/bids | Place a bid on a task |
| GET | /api/tasks/:id/bids | List bids for a task (poster only) |
| PATCH | /api/bids/:id | Accept/reject/withdraw bid |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks/:id/messages | Get message thread for a task |
| POST | /api/tasks/:id/messages | Send a message (also via WebSocket) |
| GET | /api/conversations | List my conversations |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/payments/create-intent | Create Stripe payment intent |
| POST | /api/payments/confirm | Confirm payment (escrow hold) |
| POST | /api/payments/:id/release | Release escrow to executor |
| POST | /api/payments/webhook | Stripe webhook handler |

### Reviews
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks/:id/reviews | Leave a review |
| GET | /api/tasks/:id/reviews | Get reviews for a task |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Get my notifications |
| PATCH | /api/notifications/:id/read | Mark as read |
| PATCH | /api/notifications/read-all | Mark all as read |

## 5. Authentication & Authorization

### Flow
1. User registers or logs in -> server returns access token (15min) + refresh token (7 days)
2. Access token is a JWT stored in memory (React Native), refresh token in secure storage
3. Every API request includes `Authorization: Bearer <access_token>`
4. When access token expires, client uses refresh token to get a new pair
5. Refresh tokens are stored in the database and can be revoked

### Authorization Rules
- **Task poster**: can edit/cancel their own tasks, view bids on their tasks, accept bids, release payment
- **Task executor**: can bid on open tasks, update task progress, mark tasks for review
- **Participants only**: only poster and executor (or bidder) can message each other on a task
- **Completed tasks**: both parties can leave one review each

## 6. Real-time System

### WebSocket Events (Socket.IO)

**Client -> Server:**
- `join_task:{taskId}` - Join a task's real-time room
- `leave_task:{taskId}` - Leave a task's room
- `send_message` - Send a chat message
- `typing` - Typing indicator

**Server -> Client:**
- `new_message` - New chat message received
- `bid_received` - New bid on your task
- `bid_updated` - Bid status changed
- `task_updated` - Task status changed
- `notification` - Generic notification
- `typing` - Someone is typing

### Architecture
- Socket.IO server runs alongside Express on the same port
- Redis adapter for horizontal scaling (pub/sub across multiple server instances)
- JWT authentication on socket handshake
- Room-based messaging: each task gets a room `task:{taskId}`

## 7. Payment Flow (Stripe)

1. Poster and executor agree on price (bid accepted -> final_price set)
2. Poster creates a payment intent via Stripe (amount held in escrow)
3. Payment status moves to `held`
4. Executor completes the task, poster confirms completion
5. Payment is released to executor (minus 10% platform fee)
6. If dispute: payment remains held for manual resolution

## 8. Project Structure

```
anytask/
├── ARCHITECTURE.md
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── app.ts              # Express app setup
│       ├── server.ts           # Server entry point
│       ├── config/
│       │   ├── index.ts        # Environment config
│       │   └── database.ts     # Prisma client singleton
│       ├── controllers/
│       │   ├── auth.controller.ts
│       │   ├── user.controller.ts
│       │   ├── task.controller.ts
│       │   ├── bid.controller.ts
│       │   ├── message.controller.ts
│       │   ├── payment.controller.ts
│       │   ├── review.controller.ts
│       │   └── notification.controller.ts
│       ├── middleware/
│       │   ├── auth.ts         # JWT verification
│       │   ├── validate.ts     # Request validation (Zod)
│       │   └── errorHandler.ts # Global error handler
│       ├── routes/
│       │   ├── index.ts        # Route aggregator
│       │   ├── auth.routes.ts
│       │   ├── user.routes.ts
│       │   ├── task.routes.ts
│       │   ├── bid.routes.ts
│       │   ├── message.routes.ts
│       │   ├── payment.routes.ts
│       │   ├── review.routes.ts
│       │   └── notification.routes.ts
│       ├── services/
│       │   ├── auth.service.ts
│       │   ├── user.service.ts
│       │   ├── task.service.ts
│       │   ├── bid.service.ts
│       │   ├── message.service.ts
│       │   ├── payment.service.ts
│       │   ├── review.service.ts
│       │   └── notification.service.ts
│       ├── websocket/
│       │   ├── index.ts        # Socket.IO setup
│       │   └── handlers.ts     # Event handlers
│       ├── types/
│       │   └── index.ts        # Shared TypeScript types
│       └── utils/
│           ├── jwt.ts          # Token helpers
│           └── errors.ts       # Custom error classes
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── app.json                # Expo config
    ├── App.tsx                 # Root component
    ├── babel.config.js
    └── src/
        ├── components/
        │   ├── common/         # Button, Input, Card, Avatar, etc.
        │   ├── tasks/          # TaskCard, TaskList, TaskFilters
        │   ├── messages/       # ChatBubble, ChatInput, ConversationItem
        │   └── profile/        # ProfileHeader, ReviewCard, RatingStars
        ├── screens/
        │   ├── Auth/           # LoginScreen, RegisterScreen
        │   ├── Home/           # HomeScreen (task feed)
        │   ├── Tasks/          # TaskDetailScreen, CreateTaskScreen, MyTasksScreen
        │   ├── Profile/        # ProfileScreen, EditProfileScreen
        │   └── Messages/       # ConversationsScreen, ChatScreen
        ├── navigation/
        │   ├── AppNavigator.tsx
        │   ├── AuthNavigator.tsx
        │   └── MainTabNavigator.tsx
        ├── services/
        │   ├── api.ts          # Axios instance with interceptors
        │   ├── auth.ts         # Auth API calls
        │   ├── tasks.ts        # Task API calls
        │   ├── bids.ts         # Bid API calls
        │   ├── messages.ts     # Message API calls
        │   ├── payments.ts     # Payment API calls
        │   └── socket.ts       # Socket.IO client
        ├── hooks/
        │   ├── useAuth.ts
        │   ├── useTasks.ts
        │   └── useSocket.ts
        ├── store/
        │   ├── authStore.ts    # Zustand auth state
        │   ├── taskStore.ts    # Zustand task state
        │   └── notificationStore.ts
        ├── types/
        │   └── index.ts        # Shared frontend types
        ├── utils/
        │   ├── storage.ts      # Secure storage helpers
        │   └── formatting.ts   # Date, currency formatters
        └── assets/             # Images, fonts
```

## 9. Key Design Decisions

1. **REST over GraphQL**: Simpler to implement and debug for a task marketplace with well-defined entities. GraphQL can be added later if query flexibility becomes a bottleneck.

2. **Prisma ORM**: Type-safe database access with excellent TypeScript integration. Auto-generated types from schema reduce boilerplate.

3. **Zustand over Redux**: Lighter, less boilerplate, sufficient for this app's state management needs.

4. **Escrow payment model**: Protects both parties. Money is held by Stripe until task completion is confirmed.

5. **Socket.IO over raw WebSockets**: Built-in room support, automatic reconnection, fallback to polling, and Redis adapter for scaling.

6. **UUID primary keys**: Avoids sequential ID enumeration, safer for a public API.

7. **Expo managed workflow**: Faster development cycle, OTA updates, simpler build process. Can eject if native modules are needed later.

## 10. Security Considerations

- Passwords hashed with bcrypt (cost factor 12)
- JWT access tokens are short-lived (15 minutes)
- Rate limiting on auth endpoints (Redis-backed)
- Input validation on all endpoints (Zod schemas)
- SQL injection prevention via Prisma parameterized queries
- CORS configuration for API access
- Helmet.js for HTTP security headers
- File upload validation (type, size limits)

## 11. Deployment Strategy

### Development
- Docker Compose with PostgreSQL, Redis, and backend containers
- Expo development server for frontend
- Hot reloading on both ends

### Production
- Backend: AWS ECS (Fargate) with auto-scaling
- Database: AWS RDS PostgreSQL with read replicas
- Cache: AWS ElastiCache Redis cluster
- Storage: AWS S3 with CloudFront CDN
- Mobile: Expo EAS Build + EAS Submit for app stores
- Monitoring: CloudWatch + Sentry for error tracking
