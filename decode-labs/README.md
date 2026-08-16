# DecodeLabs — Project 2: Database Integration (CRUD)

Extends the Project 1 Express API with a persistent `User` resource backed
by PostgreSQL via Prisma.

## What's new vs Project 1

- `prisma/schema.prisma` — defines the `User` model (`id`, `name`, `email`
  unique, `password`, timestamps).
- `db.js` — sets up the Prisma Client using the Postgres driver adapter
  (required in Prisma 7).
- `routes/users.js` — full CRUD for users:
  - `POST /users` — create a user
  - `GET /users` — list all users
  - `GET /users/:id` — get one user
  - `PUT /users/:id` — update a user
  - `DELETE /users/:id` — delete a user
- Duplicate emails are rejected at the database level (`@unique` on
  `email`) and handled gracefully in the API (returns `409 Conflict`
  instead of crashing).
- The original in-memory `/tasks` routes from Project 1 are left untouched.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up PostgreSQL and your `.env`**
   Copy `.env.example` to `.env` and fill in your real database
   credentials (a free local Postgres, or a hosted one like Neon/Supabase
   both work fine):
   ```bash
   cp .env.example .env
   ```

3. **Run the migration** (creates the `User` table)
   ```bash
   npm run prisma:migrate
   ```

4. **Generate the Prisma Client** (usually done automatically by migrate,
   but safe to re-run)
   ```bash
   npm run prisma:generate
   ```

5. **Start the server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:3000`.

## Testing the endpoints

Using curl (or import into Postman/Insomnia):

```bash
# Create a user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"secret123"}'

# Try creating the same email again -> 409 Conflict
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada Lovelace","email":"ada@example.com","password":"secret123"}'

# List all users
curl http://localhost:3000/users

# Get one user
curl http://localhost:3000/users/1

# Update a user
curl -X PUT http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Ada, Countess of Lovelace"}'

# Delete a user
curl -X DELETE http://localhost:3000/users/1
```

## Notes on design choices (useful for your writeup/demo)

- **Passwords**: stored as-is here to keep the milestone focused on CRUD +
  persistence. In a real app you'd hash them with `bcrypt` before saving —
  worth mentioning if asked, and an easy "bonus" to add.
- **Duplicate prevention**: enforced two ways — the `@unique` constraint
  in the Prisma schema (source of truth, database-level) and a caught
  `P2002` Prisma error code in the route handler (so the API responds
  with a clean `409` instead of a raw 500 error).
- **Separation of concerns**: `db.js` owns the Prisma connection,
  `routes/users.js` owns the User endpoints, `index.js` just wires
  everything together — mirrors how you'd structure a larger app.
