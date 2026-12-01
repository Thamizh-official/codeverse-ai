import mongoose from 'mongoose';
import { isUsingMockDB, getMockTable, saveMockDB } from '../config/db.js';

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'admin';
  xp: number;
  level: number;
  streak: number;
  lastActive: string | null;
  badges: Array<{ id: string; name: string; icon: string; date: string }>;
  certificates: Array<{ id: string; language: string; date: string; verifyCode: string }>;
  roadmaps: Array<{ language: string; progress: number; currentStep: number }>;
}

const UserSchema = new mongoose.Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streak: { type: Number, default: 0 },
  lastActive: { type: String, default: null },
  badges: [
    {
      id: String,
      name: String,
      icon: String,
      date: String
    }
  ],
  certificates: [
    {
      id: String,
      language: String,
      date: String,
      verifyCode: String
    }
  ],
  roadmaps: [
    {
      language: String,
      progress: Number,
      currentStep: Number
    }
  ]
});

const MongooseUserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

// Unified DB Adapter to handle MongoDB & Mock JSON DB
export const UserDB = {
  findOne: async (query: { email?: string; id?: string }): Promise<IUser | null> => {
    if (!isUsingMockDB) {
      if (query.email) {
        return await MongooseUserModel.findOne({ email: query.email }).lean() as unknown as IUser | null;
      }
      if (query.id) {
        return await MongooseUserModel.findById(query.id).lean() as unknown as IUser | null;
      }
      return null;
    } else {
      const users = getMockTable('users');
      if (query.email) {
        return users.find((u) => u.email === query.email) || null;
      }
      if (query.id) {
        return users.find((u) => u.id === query.id || u._id === query.id) || null;
      }
      return null;
    }
  },

  create: async (data: Partial<IUser>): Promise<IUser> => {
    if (!isUsingMockDB) {
      const user = new MongooseUserModel(data);
      const saved = await user.save();
      return saved.toObject();
    } else {
      const users = getMockTable('users');
      const newUser = {
        _id: Math.random().toString(36).substring(2, 11),
        id: Math.random().toString(36).substring(2, 11),
        xp: 0,
        level: 1,
        streak: 0,
        lastActive: null,
        badges: [],
        certificates: [],
        roadmaps: [],
        role: 'student',
        ...data
      } as IUser;
      users.push(newUser);
      saveMockDB();
      return newUser;
    }
  },

  update: async (id: string, data: Partial<IUser>): Promise<IUser | null> => {
    if (!isUsingMockDB) {
      return await MongooseUserModel.findByIdAndUpdate(id, data, { new: true }).lean() as unknown as IUser | null;
    } else {
      const users = getMockTable('users');
      const index = users.findIndex((u) => u.id === id || u._id === id);
      if (index !== -1) {
        users[index] = { ...users[index], ...data };
        saveMockDB();
        return users[index];
      }
      return null;
    }
  },

  findAll: async (): Promise<IUser[]> => {
    if (!isUsingMockDB) {
      return await MongooseUserModel.find().lean() as unknown as IUser[];
    } else {
      return getMockTable('users');
    }
  }
};
