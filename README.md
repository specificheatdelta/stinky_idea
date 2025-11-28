# Stinky Idea - User CRUD API

A REST API service for managing users with Supabase PostgreSQL database.

## Features

- Create, Read, Update, and Delete user records
- PostgreSQL database hosted on Supabase
- TypeScript for type safety
- Express.js REST API

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase project (https://supabase.com/dashboard/project/okidmeobfezzqivcknsy)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the root directory:
```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
PORT=3000
```

3. Set up the database schema by running the SQL migration in `supabase/migrations/001_create_users_table.sql` in your Supabase SQL editor.

4. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Create User
- **POST** `/api/users`
- **Body:**
  ```json
  {
    "firstName": "John",
    "lastInitial": "D",
    "phoneNumber": "123-456-7890", // optional
    "lifeGoal": "Become a software engineer",
    "dateToHitGoal": "2025-12-31"
  }
  ```

### Get User
- **GET** `/api/users/:id`
- Returns user details by ID

### Update User
- **PUT** `/api/users/:id`
- **Body:** (all fields optional, only include fields to update)
  ```json
  {
    "firstName": "Jane",
    "lastInitial": "S",
    "phoneNumber": "987-654-3210",
    "lifeGoal": "Start a business",
    "dateToHitGoal": "2026-06-30"
  }
  ```

### Delete User
- **DELETE** `/api/users/:id`
- Deletes user by ID

## Database Schema

The `users` table has the following structure:
- `id` (Primary Key, auto-increment)
- `first_name` (Required, VARCHAR)
- `last_initial` (Required, VARCHAR(1))
- `phone_number` (Optional, VARCHAR)
- `life_goal` (Required, TEXT)
- `date_to_hit_goal` (Required, DATE)

## Development

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm run type-check` - Type check without building


