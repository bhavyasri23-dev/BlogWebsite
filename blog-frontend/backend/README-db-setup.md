cd backend# Blog-App DB setup (MySQL + Sequelize)

This project uses Sequelize models:
- User
- Blog
- Comment

## Required environment variables
Create a `.env` file in `backend/` (or set env vars) with:
- DB_HOST
- DB_NAME
- DB_USER
- DB_PASSWORD
- JWT_SECRET

## Recommended startup behavior
`backend/server.js` should run:
- `sequelize.authenticate()` always
- `sequelize.sync({ alter: false })` only in development (so missing tables/columns are created safely)

## Quick test flow
1. `npm run dev` in `backend/`
2. Register a user
3. Login
4. Create a blog
5. View blogs
6. Post comments on a blog

