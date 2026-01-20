// Vercel serverless function handler for all API routes
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// Initialize database - use in-memory for serverless
// IMPORTANT: Data won't persist between function invocations
// For production, use a cloud database like MongoDB Atlas, PostgreSQL, or Supabase
let db;

const initDatabase = () => {
  db = new sqlite3.Database(':memory:');
  
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS quizzes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      created_by INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      question_order INTEGER NOT NULL,
      FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      quiz_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (quiz_id) REFERENCES quizzes(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
  });
};

// Initialize database
initDatabase();

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/register', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE constraint')) {
            return res.status(400).json({ error: 'Username or email already exists' });
          }
          return res.status(500).json({ error: 'Database error' });
        }

        const token = jwt.sign({ id: this.lastID, username }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: this.lastID, username, email } });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
  });
});

// Quiz Routes
app.get('/api/quizzes', (req, res) => {
  db.all(
    `SELECT q.id, q.title, q.description, q.created_at, u.username as created_by_name
     FROM quizzes q
     JOIN users u ON q.created_by = u.id
     ORDER BY q.created_at DESC`,
    [],
    (err, quizzes) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(quizzes || []);
    }
  );
});

app.get('/api/quizzes/:id', (req, res) => {
  const quizId = req.params.id;

  db.get(
    `SELECT q.id, q.title, q.description, q.created_at, u.username as created_by_name
     FROM quizzes q
     JOIN users u ON q.created_by = u.id
     WHERE q.id = ?`,
    [quizId],
    (err, quiz) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz not found' });
      }

      db.all(
        `SELECT id, question_text, option_a, option_b, option_c, option_d, correct_answer, question_order
         FROM questions
         WHERE quiz_id = ?
         ORDER BY question_order`,
        [quizId],
        (err, questions) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.json({ ...quiz, questions });
        }
      );
    }
  );
});

app.post('/api/quizzes', authenticateToken, (req, res) => {
  const { title, description, questions } = req.body;

  if (!title || !questions || questions.length === 0) {
    return res.status(400).json({ error: 'Title and at least one question are required' });
  }

  db.run(
    'INSERT INTO quizzes (title, description, created_by) VALUES (?, ?, ?)',
    [title, description || '', req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      const quizId = this.lastID;
      const stmt = db.prepare(
        'INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_answer, question_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      );

      questions.forEach((q, index) => {
        stmt.run(
          [quizId, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_answer, index + 1],
          (err) => {
            if (err) {
              console.error('Error inserting question:', err);
            }
          }
        );
      });

      stmt.finalize((err) => {
        if (err) {
          return res.status(500).json({ error: 'Error saving questions' });
        }
        res.json({ id: quizId, message: 'Quiz created successfully' });
      });
    }
  );
});

app.post('/api/quizzes/:id/submit', authenticateToken, (req, res) => {
  const quizId = req.params.id;
  const { answers } = req.body;

  db.all(
    `SELECT id, correct_answer FROM questions WHERE quiz_id = ? ORDER BY question_order`,
    [quizId],
    (err, questions) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      let score = 0;
      const results = questions.map((q, index) => {
        const userAnswer = answers[index];
        const isCorrect = userAnswer === q.correct_answer;
        if (isCorrect) score++;
        return {
          questionId: q.id,
          correctAnswer: q.correct_answer,
          userAnswer: userAnswer,
          isCorrect
        };
      });

      db.run(
        'INSERT INTO quiz_attempts (quiz_id, user_id, score, total_questions) VALUES (?, ?, ?, ?)',
        [quizId, req.user.id, score, questions.length],
        (err) => {
          if (err) {
            console.error('Error saving attempt:', err);
          }
        }
      );

      res.json({
        score,
        totalQuestions: questions.length,
        percentage: Math.round((score / questions.length) * 100),
        results
      });
    }
  );
});

app.get('/api/user/quizzes', authenticateToken, (req, res) => {
  db.all(
    `SELECT id, title, description, created_at FROM quizzes WHERE created_by = ? ORDER BY created_at DESC`,
    [req.user.id],
    (err, quizzes) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(quizzes || []);
    }
  );
});

// Vercel serverless function handler
module.exports = (req, res) => {
  return app(req, res);
};
