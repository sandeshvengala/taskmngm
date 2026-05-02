# Task Management App

A full-stack task management web application built with Next.js, TypeScript, Tailwind CSS, and Prisma.

## Features

- User registration and login
- Authenticated task CRUD
- Task ownership checks on the API
- Responsive dashboard for desktop and mobile
- Clean, modern UI for learning full-stack patterns

## Getting Started

1. Install dependencies.
2. Copy `.env.example` to `.env.local` and keep the default SQLite path.
3. Set a long `JWT_SECRET` value.
4. Run `npm run db:push` to create the SQLite schema.
5. Start the app with `npm run dev`.

## Scripts

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm run lint` checks the codebase.
- `npm run db:push` syncs the Prisma schema to SQLite.
- `npm run db:studio` opens Prisma Studio.
