# Personerías Jurídicas — GADLP

## 1. Base de datos (PostgreSQL)

Crear la base de datos:

```sql
CREATE DATABASE pj_gadlp;
```

## 2. Backend (puerto 3002)

```bash
cd backend
cp .env.example .env
# Editar .env con tu DB_PASSWORD de PostgreSQL
npm install
npm run start:dev
```

## 3. Frontend (puerto 3000)

En otra terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Abrir en el navegador: `http://localhost:3000`
