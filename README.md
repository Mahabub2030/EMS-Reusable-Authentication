# EMS – Reusable Authentication

A reusable authentication system designed for Employee Management Systems (EMS), built with modern full-stack technologies. The goal is to provide secure, scalable, and maintainable authentication that can be reused across different projects.

## 🚀 Project Overview

This project provides a reusable authentication foundation for employee management applications, including user registration, login, authorization, and protected routes.

## 🛠️ Technology Stack

- **Frontend:** React.js, TypeScript
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Database Hosting:** Neon PostgreSQL
- **Authentication:** JWT
- **Validation:** Zod
- **Package Manager:** Bun

## ✨ Key Features

- User Registration
- User Login
- JWT-based Authentication
- Password Hashing
- Protected API Routes
- Role-Based Access Control (RBAC)
- Input Validation
- Centralized Error Handling
- Reusable Authentication Middleware
- Secure User Management

## 📁 Project Structure

```text
ems-reusable-auth/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       └── services/
│
├── server/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── modules/
│       │   └── auth/
│       ├── routes/
│       ├── utils/
│       └── app.ts
│
├── prisma/
│   └── schema.prisma
│
├── .env.example
├── package.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/USERNAME/ems-reusable-auth.git
```

### 2. Navigate to Project

```bash
cd ems-reusable-auth
```

### 3. Install Dependencies

```bash
bun install
```

### 4. Configure Environment Variables

Create a `.env` file:

```env
DATABASE_URL="your_neon_database_url"
JWT_SECRET="your_secret_key"
PORT=8000
```

### 5. Database Migration

```bash
bunx prisma migrate dev
```

### 6. Run Development Server

```bash
bun run dev
```

## 🔐 Authentication Workflow

1. User submits registration details.
2. Backend validates the request.
3. Password is securely hashed.
4. User information is stored in PostgreSQL.
5. User logs in with credentials.
6. Server verifies credentials and issues a JWT.
7. Authentication middleware protects private endpoints.

## 🎯 Project Goals

- Build reusable authentication modules.
- Follow clean code architecture.
- Implement secure authentication practices.
- Develop scalable backend applications.
- Reuse authentication across future projects.

## 📚 Learning Objectives

This project is also a practical learning resource for:

- TypeScript
- Express.js
- PostgreSQL
- Prisma ORM
- JWT Authentication
- Backend Architecture
- Role-Based Access Control

## 👨‍💻 Author

**Mahabub Alam**

Full Stack Developer | React | Node.js | TypeScript | PostgreSQL

- GitHub: https://github.com/Mahabub2030
- Portfolio: https://mahabubalam.vercel.app

---

⭐ If you find this project useful, consider giving it a star!
# EMS-Reusable-Authentication
