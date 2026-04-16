<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

<h1 align="center">Bank API — Route Assessment</h1>

<p align="center">A RESTful banking API built with <a href="http://nestjs.com" target="_blank">NestJS</a>, TypeORM, and PostgreSQL.</p>

---

## API Documentation (Swagger)

> Interactive API docs with pre-filled request examples:

**[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

---

## Features

- **Auth** — JWT-based register & login
- **Users** — Profile management
- **Bank Accounts** — Auto-created on registration, multiple accounts supported
- **Transactions** — Deposit, Withdraw, Transfer with full audit trail
- **Beneficiaries** — Save frequent transfer recipients
- **Rate Limiting** — 10 requests / 60 seconds per IP
- **Swagger UI** — Full API documentation with examples

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | NestJS |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | TypeORM |
| Auth | JWT (`@nestjs/jwt`) |
| Validation | `class-validator` |
| Docs | Swagger (`@nestjs/swagger`) |
| Rate Limiting | `@nestjs/throttler` |
| Password Hashing | bcrypt |

---

## License

MIT
