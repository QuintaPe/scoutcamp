# ⛺ ScoutCamp — Reservas en centros scouts

<div align="center">

![ScoutCamp](https://img.shields.io/badge/ScoutCamp-TFG%20UMA-2E7D32?style=for-the-badge)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?style=for-the-badge&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript)
![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb)
![Google Cloud](https://img.shields.io/badge/Cloud%20Storage-Documentos-4285F4?style=for-the-badge&logo=googlecloud)

**Sistema de gestión de reservas en centros scouts**

⛺ [**Abrir ScoutCamp**](https://scoutcamp.alejandroquintana.dev)

[Descripción](#-descripción) • [Características](#-características) • [Monorepo](#-monorepo) • [Puesta en marcha](#-puesta-en-marcha) • [Arquitectura](#️-arquitectura) • [Despliegue](#-despliegue)

</div>

---

## 📖 Descripción

**ScoutCamp** simplifica la gestión de reservas en campamentos y centros scouts. Los grupos buscan un campamento, eligen fechas y reservan. Los gestores de cada centro administran sus instalaciones y reservas, y los administradores supervisan todo el sistema.

🎓 Es mi **Trabajo de Fin de Grado** de Ingeniería Informática en la **Universidad de Málaga**.

---

## ✨ Características

### 🏕️ Para los grupos
- ✅ **Exploración de campamentos** con información detallada, fotos y ubicación en el mapa
- ✅ **Reserva guiada** con selección de fechas y opciones
- ✅ **Valoraciones y comentarios** de los campamentos reservados

### 🧭 Para gestores y administradores
- ✅ **Panel de administración** de campamentos, reservas y usuarios
- ✅ **Gestión de documentos** del centro (en Google Cloud Storage)
- ✅ **Roles** de usuario, gestor y administrador

### 🛠️ Técnicas
- 🔐 **Autenticación** con JWT y contraseñas cifradas con bcrypt
- ✉️ **Correos de notificación** a usuarios y administradores
- 💬 **Mensajería interna** entre grupos, campamentos y administradores
- 🌍 **Multiidioma**: español, inglés, francés y alemán
- 📱 **Responsive**: pensado también para el móvil

---

## 📸 Capturas

<div align="center">

| Inicio | Campamentos |
|:------:|:-----------:|
| ![Inicio](docs/screenshots/home.png) | ![Campamentos](docs/screenshots/campings.png) |
| **Ficha del campamento** | **Mis reservas** |
| ![Ficha del campamento](docs/screenshots/camping.png) | ![Mis reservas](docs/screenshots/bookings.png) |
| **Panel del gestor** | **Inicio de sesión** |
| ![Panel del gestor](docs/screenshots/manager.png) | ![Inicio de sesión](docs/screenshots/login.png) |

</div>

---

## 📦 Monorepo

| App | Paquete | Qué es | Stack | Despliegue |
|-----|---------|--------|-------|------------|
| [`apps/web`](apps/web) | `@scoutcamp/web` | Cliente web | Angular 22 · Angular Material · Google Maps · ngx-translate | ▲ Vercel |
| [`apps/api`](apps/api) | `@scoutcamp/api` | API REST | Express 5 · Mongoose (MongoDB) · Cloud Storage · Nodemailer · i18n | 🖥️ VPS (PM2 + nginx) |

```
scoutcamp/
├── apps/
│   ├── api/                  # API REST
│   │   └── src/
│   │       ├── routes/       # auth, campings, conversaciones, documentos, usuarios
│   │       ├── controllers/  # Lógica y acceso a la base de datos
│   │       ├── models/       # Modelos de Mongoose
│   │       ├── validators/   # express-validator
│   │       ├── i18n/         # Traducciones de los correos
│   │       ├── database.js   # Conexión a MongoDB
│   │       └── mailer.js     # Envío de correos
│   └── web/                  # Cliente Angular
│       └── src/app/
│           ├── auth/         # Login y registro
│           ├── user/         # Reservas, favoritos y correo del usuario
│           ├── manager/      # Gestión de un campamento
│           ├── admin/        # Panel de administración
│           ├── camping/      # Explorar, ficha y reserva
│           ├── core/         # Servicios, guardas y modelos
│           └── shared/       # Componentes y pipes comunes
│       └── src/styles/       # Tema: colores, tipografía y estilos base
├── .github/workflows/        # CI por app y despliegue de la API
├── package.json              # npm workspaces y scripts globales
└── package-lock.json         # Un único lockfile
```

---

## 🚀 Puesta en marcha

### Requisitos

- **Node.js** 22+ (`nvm use` / `fnm use` leen el `.nvmrc`)
- **npm** 10+
- Una base de datos **MongoDB** y, para los documentos, una clave de servicio de **Google Cloud Storage**

### Instalación

```bash
git clone https://github.com/QuintaPe/scoutcamp.git
cd scoutcamp
npm install

cp apps/api/.env.example apps/api/.env   # y rellena las variables
# Para subir documentos: deja la clave de servicio en apps/api/googleCloudKey.json

npm run dev
```

⛺ Web en `http://localhost:4200` · 🔌 API en `http://localhost:3000`

> La URL de la API que usa la web está en `apps/web/src/environments/environment.ts`.

### ⚙️ Variables de la API

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto de la API |
| `JWT_SECRET` | Secreto para firmar los tokens |
| `MONGODB_HOST` / `MONGODB_DB` | Clúster (`usuario:contraseña@host`) y base de datos de MongoDB |
| `BASE_URL` | URL pública de la web, para los enlaces de los correos |
| `EMAIL_USER` / `EMAIL_PASSWORD` | Cuenta que envía los correos |

### 🧪 Scripts

| Comando | Qué hace |
|---------|----------|
| `npm run dev` | Arranca API y web a la vez |
| `npm run dev:api` / `npm run dev:web` | Arranca solo una |
| `npm run build` | Compila la web |
| `npm run check` | Comprueba la API y compila la web (lo mismo que la CI) |

---

## 🏗️ Arquitectura

```
┌───────────────────────────┐        REST + JWT        ┌───────────────────────────┐
│    apps/web (Angular)     │ ◄──────────────────────► │     apps/api (Express)    │
│                           │        /api/v1/*         │                           │
│  módulos por rol          │                          │  routes → validators →    │
│  user · manager · admin   │                          │  controllers → models     │
└───────────────────────────┘                          └──┬──────────┬──────────┬──┘
                                                          │          │          │
                                                   ┌──────▼───┐ ┌────▼─────┐ ┌──▼───────┐
                                                   │ MongoDB  │ │  Cloud   │ │  Correo  │
                                                   │          │ │ Storage  │ │  (SMTP)  │
                                                   └──────────┘ └──────────┘ └──────────┘
```

---

## 🌍 Despliegue

| Qué | Dónde | Cómo |
|-----|-------|------|
| ⛺ Web | [scoutcamp.alejandroquintana.dev](https://scoutcamp.alejandroquintana.dev) | Vercel, Root Directory `apps/web`, en cada push a `main` |
| 🔌 API | [api.scoutcamp.alejandroquintana.dev](https://api.scoutcamp.alejandroquintana.dev) | VPS con PM2 detrás de nginx; `deploy-api.yml` al cambiar `apps/api/**` |

La **CI** (`.github/workflows/ci.yml`) comprueba la API y compila la web **solo cuando cambian**; el job `ci-ok` es el que se marca como obligatorio.

---

## 📝 Futuras líneas

- [ ] 💳 Pago en línea de las reservas
- [ ] 🔔 Notificaciones push
- [ ] 🧭 Mejoras en la interfaz de administración
- [ ] 🎨 Más opciones de personalización de los campamentos
- [ ] 📣 Compartir experiencias en redes sociales

---

## 👨‍💻 Autor

**Alejandro Quintana Pérez**

[![GitHub](https://img.shields.io/badge/GitHub-QuintaPe-181717?style=flat-square&logo=github)](https://github.com/QuintaPe)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-alejandroqp-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/alejandroqp/)

---

<div align="center">

**¿Te gustó el proyecto? ¡Dale una ⭐!**

Hecho con ❤️ y ☕ en la Universidad de Málaga

</div>
