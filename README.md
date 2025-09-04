# Backend (Notes + PDF Scanner API)

## Setup
```bash
cd backend
cp .env.sample .env   # edit MONGO_URI + JWT_SECRET
npm install
npm run dev           # or: npm start
```
- Runs on `http://localhost:5000`
- Static files served from `/uploads` (generated PDFs downloadable here).

## Endpoints
- `POST /api/auth/register` `{ email, password }` -> `{ token }`
- `POST /api/auth/login` `{ email, password }` -> `{ token }`
- `GET /api/notes` (auth) -> list notes
- `POST /api/notes` (auth) `{ title, content }`
- `PUT /api/notes/:id` (auth) `{ title, content }`
- `DELETE /api/notes/:id` (auth)
- `POST /api/pdf/build` (auth) `FormData(images[])` -> `{ file: "/uploads/generated/<name>.pdf" }`
