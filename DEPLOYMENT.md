# Vercel Deployment Guide

## Quick Start

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```
   
   Follow the prompts:
   - Set up and deploy? **Yes**
   - Which scope? Select your account
   - Link to existing project? **No** (for first deployment)
   - Project name? **quiz-maker** (or your preferred name)
   - Directory? **./** (current directory)
   - Override settings? **No**

4. **Set Environment Variables**:
   - Go to your project on [Vercel Dashboard](https://vercel.com/dashboard)
   - Navigate to Settings → Environment Variables
   - Add: `JWT_SECRET` with a secure random string (e.g., generate one using `openssl rand -base64 32`)

5. **Redeploy** (to apply environment variables):
   ```bash
   vercel --prod
   ```

## Alternative: Deploy via GitHub

1. Push your code to GitHub (already done)
2. Go to [Vercel Dashboard](https://vercel.com/dashboard)
3. Click "Add New Project"
4. Import your GitHub repository: `kannan0132/Quiz-Maker`
5. Configure:
   - Framework Preset: **Other**
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/dist`
   - Install Command: `npm install`
6. Add Environment Variable: `JWT_SECRET`
7. Click "Deploy"

## Important Notes

### Database Limitation
⚠️ **The current setup uses an in-memory SQLite database which resets on each serverless function invocation.**

**For production, you MUST migrate to a cloud database:**

**Option 1: MongoDB Atlas (Recommended)**
- Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get connection string
- Install: `npm install mongodb`
- Update `api/[...route].js` to use MongoDB

**Option 2: Supabase (PostgreSQL)**
- Sign up at [Supabase](https://supabase.com)
- Create a new project
- Get connection string
- Install: `npm install @supabase/supabase-js`
- Update `api/[...route].js` to use Supabase

**Option 3: PlanetScale (MySQL)**
- Sign up at [PlanetScale](https://planetscale.com)
- Create a database
- Get connection string
- Install: `npm install @planetscale/database`
- Update `api/[...route].js` to use PlanetScale

### Environment Variables

Required:
- `JWT_SECRET`: Secret key for JWT token signing (use a strong random string)

Optional:
- `NODE_ENV`: Set to `production`

## Troubleshooting

### Build Fails
- Check that all dependencies are in `package.json`
- Ensure `client/package.json` has all required dependencies
- Try running `npm run build` locally first

### API Routes Not Working
- Verify `api/[...route].js` exists
- Check that Express and other dependencies are in root `package.json`
- Review Vercel function logs in the dashboard

### Database Issues
- Remember: In-memory database won't persist data
- Migrate to a cloud database for production use

## Testing Deployment

After deployment, test:
1. Visit your Vercel URL
2. Try registering a new user
3. Create a quiz
4. Take a quiz
5. Check if data persists (it won't with in-memory DB)

## Production Checklist

- [ ] Set `JWT_SECRET` environment variable
- [ ] Migrate to cloud database (MongoDB/Supabase/PlanetScale)
- [ ] Update database connection in `api/[...route].js`
- [ ] Test all API endpoints
- [ ] Verify authentication works
- [ ] Test quiz creation and taking
- [ ] Check mobile responsiveness
- [ ] Set up custom domain (optional)
