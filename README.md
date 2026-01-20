# Online Quiz Maker

A full-stack web application that enables users to create and take quizzes. Users can build quizzes with multiple-choice questions, and others can take these quizzes to receive immediate feedback on their scores.

## Features

- **User Authentication**: Register and login with secure JWT-based authentication
- **Quiz Creation**: Create quizzes with multiple-choice questions (A, B, C, D options)
- **Quiz Taking**: Take quizzes with one question displayed at a time
- **Immediate Feedback**: Get instant results with score, percentage, and correct answers
- **Quiz Listing**: Browse all available quizzes created by users
- **Mobile Responsive**: Fully responsive design that works on desktop, tablet, and mobile devices
- **User Dashboard**: View your created quizzes

## Tech Stack

### Frontend
- React 18
- React Router DOM
- Vite
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express.js
- SQLite3
- JWT (JSON Web Tokens)
- bcryptjs

## Installation

1. **Clone or navigate to the project directory**

2. **Install all dependencies** (root, server, and client):
   ```bash
   npm run install-all
   ```

   Or install manually:
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

## Running the Application

### Development Mode (Runs both server and client)

From the root directory:
```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

### Run Separately

**Backend only:**
```bash
npm run server
# or
cd server && npm start
```

**Frontend only:**
```bash
npm run client
# or
cd client && npm run dev
```

## Usage

1. **Register/Login**: Create an account or login to start creating quizzes
2. **Create Quiz**: Click "Create Quiz" to build your own quiz with multiple-choice questions
3. **Browse Quizzes**: View all available quizzes on the "Browse Quizzes" page
4. **Take Quiz**: Click on any quiz to start taking it. Questions are displayed one at a time
5. **View Results**: After submitting, see your score, percentage, and review correct answers

## Project Structure

```
online-quiz-maker/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   └── App.jsx        # Main app component
│   └── package.json
├── server/                 # Express backend
│   ├── index.js           # Server entry point
│   ├── quiz.db            # SQLite database (created automatically)
│   └── package.json
└── package.json           # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/register` - Register a new user
- `POST /api/login` - Login user

### Quizzes
- `GET /api/quizzes` - Get all quizzes
- `GET /api/quizzes/:id` - Get a specific quiz with questions
- `POST /api/quizzes` - Create a new quiz (requires authentication)
- `POST /api/quizzes/:id/submit` - Submit quiz answers (requires authentication)
- `GET /api/user/quizzes` - Get user's created quizzes (requires authentication)

## Database Schema

The application uses SQLite with the following tables:
- `users` - User accounts
- `quizzes` - Quiz information
- `questions` - Quiz questions with options
- `quiz_attempts` - User quiz attempts and scores

## Security Features

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Protected routes on both frontend and backend
- SQL injection protection using parameterized queries

## Mobile Responsiveness

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

All components use Tailwind CSS with responsive breakpoints for optimal viewing on all devices.

## Deployment

### Deploying to Vercel

This application is configured for deployment on Vercel. Follow these steps:

1. **Install Vercel CLI** (optional, you can also use the web interface):
   ```bash
   npm i -g vercel
   ```

2. **Deploy to Vercel**:
   ```bash
   vercel
   ```
   Or connect your GitHub repository to Vercel through the [Vercel Dashboard](https://vercel.com/dashboard).

3. **Set Environment Variables**:
   In your Vercel project settings, add:
   - `JWT_SECRET`: A secure random string for JWT token signing

4. **Important Database Note**:
   ⚠️ **The current setup uses an in-memory SQLite database which won't persist data on Vercel serverless functions.**
   
   For production, you should:
   - Use a cloud database like **MongoDB Atlas**, **PostgreSQL** (Supabase, Neon, etc.), or **PlanetScale**
   - Update the database connection in `api/[...route].js` to use your cloud database
   - The in-memory database is only suitable for testing/demos

5. **Build Configuration**:
   - Build Command: `cd client && npm install && npm run build`
   - Output Directory: `client/dist`
   - Install Command: `npm install`

### Alternative: Deploy Frontend and Backend Separately

You can also deploy:
- **Frontend** to Vercel (static hosting)
- **Backend** to Railway, Render, or another Node.js hosting service

If deploying separately, update `client/src/utils/api.js` to point to your backend URL:
```javascript
const api = axios.create({
  baseURL: process.env.VITE_API_URL || 'https://your-backend-url.com/api',
  // ...
});
```

## Notes

- The SQLite database (`quiz.db`) is created automatically on first server start (local development)
- JWT tokens expire after 7 days
- Default JWT secret is set for development (change in production)
- Server runs on port 5000, client on port 3000 (local development)

## Future Enhancements

Potential features to add:
- Quiz categories/tags
- Timer for quizzes
- Quiz statistics and analytics
- Social sharing
- Quiz editing and deletion
- User profiles
- Leaderboards

