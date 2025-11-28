# Deployment Guide

## Step 1: Commit to GitHub

### If you haven't created a GitHub repository yet:

1. Go to [GitHub](https://github.com/new) and create a new repository
2. Name it (e.g., `stinky-idea`)
3. **Don't** initialize with README, .gitignore, or license (we already have these)
4. Copy the repository URL

### Add remote and push:

```bash
# Add your GitHub repository as remote (replace with your actual URL)
git remote add origin https://github.com/YOUR_USERNAME/stinky-idea.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 2: Deploy Database Schema to Supabase

### Option A: Using Supabase Dashboard (Recommended for first time)

1. Go to your Supabase project: https://supabase.com/dashboard/project/okidmeobfezzqivcknsy
2. Navigate to **SQL Editor** (left sidebar)
3. Click **New Query**
4. Copy the contents of `supabase/migrations/001_create_users_table.sql`
5. Paste into the SQL Editor
6. Click **Run** to execute the migration

### Option B: Using Supabase CLI (For future migrations)

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Login to Supabase:
   ```bash
   supabase login
   ```

3. Link your project:
   ```bash
   supabase link --project-ref okidmeobfezzqivcknsy
   ```

4. Push migrations:
   ```bash
   supabase db push
   ```

## Step 3: Set Up Environment Variables

1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy your:
   - **Project URL** (SUPABASE_URL)
   - **anon/public key** (SUPABASE_KEY)

3. Create a `.env` file in your project root:
   ```env
   SUPABASE_URL=your_project_url_here
   SUPABASE_KEY=your_anon_key_here
   PORT=3000
   ```

4. **Important**: Add `.env` to `.gitignore` (already done) - never commit secrets!

## Step 4: Test Locally

```bash
# Install dependencies (if not already done)
npm install

# Run the server
npm run dev
```

Test the API:
- Health check: http://localhost:3000/health
- Create user: POST http://localhost:3000/api/users

## Step 5: Deploy API (Optional - for production)

### Option A: Deploy to Vercel/Netlify/Railway

These platforms can host Node.js APIs:

1. **Vercel**:
   - Install Vercel CLI: `npm i -g vercel`
   - Run: `vercel`
   - Add environment variables in Vercel dashboard

2. **Railway**:
   - Connect your GitHub repo
   - Add environment variables
   - Deploy automatically

3. **Render**:
   - Connect GitHub repo
   - Set build command: `npm install && npm run build`
   - Set start command: `npm start`
   - Add environment variables

### Option B: Use Supabase Edge Functions (Alternative)

If you want to use Supabase's serverless functions instead:

1. Install Supabase CLI
2. Initialize functions: `supabase functions new user-crud`
3. Deploy: `supabase functions deploy user-crud`

## Verification Checklist

- [ ] Database schema deployed to Supabase
- [ ] Environment variables configured
- [ ] API tested locally
- [ ] Code committed to GitHub
- [ ] Repository pushed to GitHub
- [ ] (Optional) API deployed to hosting platform

## Next Steps After Deployment

1. Test all CRUD operations:
   - Create user (POST)
   - Get user (GET)
   - Update user (PUT)
   - Delete user (DELETE)

2. Consider adding:
   - Authentication/Authorization
   - Rate limiting
   - Input validation middleware
   - API documentation (Swagger/OpenAPI)
   - CI/CD pipeline

