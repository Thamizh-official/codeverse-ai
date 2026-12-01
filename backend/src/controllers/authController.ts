import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserDB } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'codeverse_secret_key_12345';

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingUser = await UserDB.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await UserDB.create({
      name,
      email,
      passwordHash,
      role: role === 'admin' ? 'admin' : 'student',
      xp: 0,
      level: 1,
      streak: 1,
      lastActive: new Date().toISOString()
    });

    const token = jwt.sign({ id: newUser._id || (newUser as any).id, email: newUser.email, role: newUser.role }, JWT_SECRET, {
      expiresIn: '7d'
    });

    const { passwordHash: _, ...userWithoutPassword } = newUser;
    return res.status(201).json({ token, user: userWithoutPassword });
  } catch (err: any) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Server error during registration' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await UserDB.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check & update streak
    let updatedStreak = user.streak || 0;
    const now = new Date();
    const lastActiveDate = user.lastActive ? new Date(user.lastActive) : null;
    if (lastActiveDate) {
      const diffTime = Math.abs(now.getTime() - lastActiveDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        updatedStreak += 1;
      } else if (diffDays > 1) {
        updatedStreak = 1; // streak reset
      }
    } else {
      updatedStreak = 1;
    }

    const updatedUser = await UserDB.update(user._id || (user as any).id, {
      streak: updatedStreak,
      lastActive: now.toISOString()
    });

    const token = jwt.sign(
      { id: user._id || (user as any).id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { passwordHash: _, ...userWithoutPassword } = updatedUser || user;
    return res.status(200).json({ token, user: userWithoutPassword });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Server error during login' });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    const user = await UserDB.findOne({ id: req.user.id });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    const { passwordHash: _, ...userWithoutPassword } = user;
    return res.status(200).json({ user: userWithoutPassword });
  } catch (err: any) {
    console.error('Profile fetch error:', err);
    return res.status(500).json({ error: 'Server error fetching profile' });
  }
};
