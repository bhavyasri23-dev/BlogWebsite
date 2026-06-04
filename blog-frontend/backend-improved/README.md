# Blog Backend (Improved v2.0)

## 🚀 Setup

```bash
npm install
```

Edit `.env` and set your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=blogdb
JWT_SECRET=some_long_random_secret
```

Create the database in MySQL:
```sql
CREATE DATABASE blogdb;
```

Start the server:
```bash
npm run dev     # development (nodemon)
npm start       # production
```

Server runs on **http://localhost:5000**

---

## 📡 API Endpoints

### Auth
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/register | ❌ | Create account |
| POST | /api/auth/login | ❌ | Login, returns JWT |
| GET | /api/auth/profile | ✅ | Get own profile |

### Blogs
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/blogs | ❌ | All blogs |
| GET | /api/blogs/me | ✅ | My blogs |
| GET | /api/blogs/:id | ❌ | Single blog |
| POST | /api/blogs | ✅ | Create blog |
| PUT | /api/blogs/:id | ✅ | Update own blog |
| DELETE | /api/blogs/:id | ✅ | Delete own blog |

### Comments
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | /api/comments/:blogId | ❌ | Get comments for blog |
| POST | /api/comments/:blogId | ✅ | Add comment |
| DELETE | /api/comments/:id | ✅ | Delete own comment |

---

## 🐛 Bugs Fixed

### Critical
1. **Plain-text passwords** — `routes/auth.js` was calling `User.create()` directly without hashing. Passwords were stored in plain text in the DB. Fixed by routing through `authController` which uses `bcrypt`.

2. **`/api/blogs/me` unreachable** — In `routes/blogs.js`, the `/me` route was registered *after* `/:id`. Express matched "me" as an ID parameter, so `getMyBlogs` never ran. Fixed by placing `/me` before `/:id`.

3. **Unauthenticated comment posting** — `routes/comments.js` had raw inline code with no auth middleware. Anyone could post comments without being logged in, or forge the `userId` in the request body. Fixed by using the controller + auth middleware.

4. **Hardcoded DB credentials** — `config/db.js` had credentials in source code instead of reading from `.env`. Fixed to use `process.env.*`.

5. **Duplicate associations** — `models/index.js` and `models/associations.js` both defined the same Sequelize associations, causing duplicate foreign key warnings. Merged into one file (`models/index.js`).

### Model issues
6. **Missing `image` field on Blog model** — `blogController` reads/writes `image` but the Sequelize model didn't define it, so it was silently ignored.

7. **Missing `role` field on User model** — JWT token was encoding `role` but the field didn't exist in the model.

8. **Doubled JWT_SECRET in .env** — `.env` had `JWT_SECRET=JWT_SECRET=...` which made `process.env.JWT_SECRET` literally `"JWT_SECRET=myVeryStrongSecretKey123"`.

### Security & quality
9. **No input validation** — Added validation for required fields, password length, email format.

10. **Vague auth error messages** — Login now returns the same message for wrong email vs wrong password (avoids user enumeration).

11. **`blog.update(req.body)`** — `updateBlog` was passing the raw request body to Sequelize, allowing a malicious user to overwrite `userId`. Fixed to only allow safe fields.

12. Added `helmet` for security headers, `morgan` for request logging, `express-rate-limit` on auth routes.
