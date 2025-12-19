# Therapy App

Aplicación de gestión terapéutica construida con Next.js 15, Tailwind CSS, Prisma y Turso.

## Stack Tecnológico

- **Framework:** Next.js 15 con App Router
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS con sistema de diseño moderno
- **Base de datos:** Prisma ORM con Turso (libSQL) para producción
- **Deployment:** Netlify
- **Node.js:** v20.19.0

## Requisitos Previos

- Node.js 20.19+ (usar nvm para gestión de versiones)
- npm 10+

## Configuración Inicial

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
   - Copiar `.env` y ajustar las variables según necesidad
   - Para desarrollo local, usa SQLite por defecto
   - Para producción con Turso, configura `DATABASE_URL` y `DATABASE_AUTH_TOKEN`

3. Generar el cliente de Prisma:
```bash
npm run db:generate
```

4. Push del schema a la base de datos:
```bash
npm run db:push
```

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm start` - Inicia el servidor de producción
- `npm run lint` - Ejecuta el linter

### Scripts de Base de Datos

- `npm run db:generate` - Genera el cliente de Prisma
- `npm run db:push` - Sincroniza el schema con la base de datos
- `npm run db:studio` - Abre Prisma Studio para gestionar datos

### Scripts de Netlify

- `npm run netlify:dev` - Desarrollo local con Netlify
- `npm run netlify:deploy` - Deploy preview
- `npm run netlify:deploy:prod` - Deploy a producción

## Estructura del Proyecto

```
therapy/
├── app/                    # App Router de Next.js
│   ├── layout.tsx         # Layout principal
│   ├── page.tsx           # Página de inicio
│   └── globals.css        # Estilos globales
├── components/            # Componentes reutilizables
├── lib/                   # Utilidades y configuraciones
│   ├── db.ts             # Cliente de Prisma configurado
│   └── utils.ts          # Funciones helper
├── prisma/               # Schema y migraciones de Prisma
│   └── schema.prisma     # Definición del schema
├── hooks/                # Custom hooks de React
├── types/                # Definiciones de tipos TypeScript
├── utils/                # Funciones utilitarias
└── generated/            # Cliente generado de Prisma

```

## Configuración de Turso

Para usar Turso en producción:

1. Crea una base de datos en [Turso](https://turso.tech)
2. Obtén tu `DATABASE_URL` y `DATABASE_AUTH_TOKEN`
3. Configura estas variables en Netlify o tu archivo `.env`

El proyecto detectará automáticamente si estás usando Turso y utilizará el adaptador libSQL correspondiente.

## Deployment en Netlify

1. Instala Netlify CLI (ya incluido en devDependencies)
2. Autentícate: `npx netlify login`
3. Inicializa el sitio: `npx netlify init`
4. Configura las variables de entorno en Netlify
5. Deploy: `npm run netlify:deploy:prod`

## Desarrollo

El proyecto está configurado con:
- TypeScript para type safety
- ESLint para calidad de código
- Tailwind CSS con sistema de diseño basado en variables CSS
- Dark mode mediante clase
- Prisma para gestión de base de datos con soporte para Turso

## Licencia

Privado
