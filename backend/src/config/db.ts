import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export let isUsingMockDB = false;
const MOCK_DB_DIR = path.join(__dirname, '..', '..', 'data');
const MOCK_DB_FILE = path.join(MOCK_DB_DIR, 'db.json');

// Interface for Mock DB JSON structure
interface MockDatabase {
  users: any[];
  tutorials: any[];
  challenges: any[];
  submissions: any[];
  announcements: any[];
}

let mockDBData: MockDatabase = {
  users: [],
  tutorials: [],
  challenges: [],
  submissions: [],
  announcements: []
};

// Seed initial data if the file is empty
const seedInitialData = () => {
  mockDBData.tutorials = [
    {
      id: 'html-intro',
      language: 'html',
      category: 'frontend',
      title: 'Introduction to HTML5',
      difficulty: 'Beginner',
      content: 'HTML stands for Hyper Text Markup Language. It is the standard markup language for creating Web pages.',
      quiz: [
        {
          question: 'What does HTML stand for?',
          options: ['Hyper Text Markup Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language', 'Hyper Text Makeup Language'],
          answer: 0
        }
      ]
    },
    {
      id: 'python-basics',
      language: 'python',
      category: 'backend',
      title: 'Python Variables & Strings',
      difficulty: 'Beginner',
      content: 'Python is a high-level, interpreted programming language. Variables in Python are created when you assign a value to it.',
      quiz: [
        {
          question: 'Which of the following is a valid variable name in Python?',
          options: ['2variable', 'var-name', 'var_name', 'var name'],
          answer: 2
        }
      ]
    }
  ];
  mockDBData.challenges = [
    {
      id: 'js-two-sum',
      language: 'javascript',
      title: 'Two Sum Challenge',
      difficulty: 'Easy',
      description: 'Write a function sum(a, b) that returns the sum of two numbers.',
      starterCode: 'function sum(a, b) {\n  // Write your code here\n  return 0;\n}',
      testCases: [
        { input: 'sum(1, 2)', expected: '3' },
        { input: 'sum(-5, 5)', expected: '0' }
      ]
    },
    {
      id: 'py-factorial',
      language: 'python',
      title: 'Factorial Calculator',
      difficulty: 'Medium',
      description: 'Write a function factorial(n) that returns the factorial of an integer n.',
      starterCode: 'def factorial(n):\n    # Write your code here\n    pass',
      testCases: [
        { input: 'factorial(5)', expected: '120' },
        { input: 'factorial(0)', expected: '1' }
      ]
    }
  ];
  mockDBData.announcements = [
    {
      id: 'ann-1',
      title: 'Welcome to CodeVerse AI!',
      content: 'Start your journey with our interactive compiler and state-of-the-art AI Coding Tutor.',
      date: new Date().toISOString()
    }
  ];
  saveMockDB();
};

export const loadMockDB = () => {
  if (!fs.existsSync(MOCK_DB_DIR)) {
    fs.mkdirSync(MOCK_DB_DIR, { recursive: true });
  }
  if (fs.existsSync(MOCK_DB_FILE)) {
    try {
      const data = fs.readFileSync(MOCK_DB_FILE, 'utf-8');
      mockDBData = JSON.parse(data);
    } catch (e) {
      console.error('Error reading Mock DB, resetting.', e);
      seedInitialData();
    }
  } else {
    seedInitialData();
  }
};

export const saveMockDB = () => {
  try {
    fs.writeFileSync(MOCK_DB_FILE, JSON.stringify(mockDBData, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save Mock DB', e);
  }
};

export const getMockTable = (table: keyof MockDatabase) => {
  return mockDBData[table];
};

export const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.warn('⚠️ MONGODB_URI is not defined in environment variables. Switching to local JSON Mock DB.');
    isUsingMockDB = true;
    loadMockDB();
    console.log(`🚀 Mock Database initialized successfully at ${MOCK_DB_FILE}`);
    return;
  }

  try {
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB Database server.');
  } catch (err) {
    console.error('❌ MongoDB Connection Error. Falling back to local JSON Mock DB.', err);
    isUsingMockDB = true;
    loadMockDB();
    console.log(`🚀 Mock Database initialized successfully at ${MOCK_DB_FILE}`);
  }
};
