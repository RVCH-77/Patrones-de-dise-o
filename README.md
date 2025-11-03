# Login Express + MySQL

Backend minimal para login usando Node.js, Express y MySQL.

## Requisitos
- Node.js 16+
- MySQL en ejecución

## Configuración
1. Copia `.env.example` a `.env` y ajusta los valores:

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=auth_db
JWT_SECRET=supersecret
```

2. Instala dependencias:
```
npm install express mysql2 bcryptjs jsonwebtoken dotenv
npm install -D nodemon
```

3. Crea la base y el usuario demo:
```
npm run seed
```

4. Arranca el servidor:
```
npm run dev
```

## Endpoints
- `GET /health` — Comprobación rápida.
- `POST /auth/login` — Body: `{ "email": "demo@example.com", "password": "secret123" }`
  - Respuesta: `{ token, user }`