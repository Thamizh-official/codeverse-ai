import mongoose from 'mongoose';
import { isUsingMockDB, getMockTable, saveMockDB } from '../config/db.js';

export interface ITestCase {
  input: string;
  expected: string;
}

export interface IChallenge {
  _id?: string;
  id: string;
  language: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  starterCode: string;
  testCases: ITestCase[];
}

const ChallengeSchema = new mongoose.Schema<IChallenge>({
  id: { type: String, required: true, unique: true },
  language: { type: String, required: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
  description: { type: String, required: true },
  starterCode: { type: String, required: true },
  testCases: [
    {
      input: String,
      expected: String
    }
  ]
});

const MongooseChallengeModel = mongoose.models.Challenge || mongoose.model<IChallenge>('Challenge', ChallengeSchema);

export const ChallengeDB = {
  find: async (query: { language?: string }): Promise<IChallenge[]> => {
    if (!isUsingMockDB) {
      return await MongooseChallengeModel.find(query).lean() as unknown as IChallenge[];
    } else {
      let list = getMockTable('challenges') as IChallenge[];
      if (query.language) {
        list = list.filter((c) => c.language.toLowerCase() === query.language?.toLowerCase());
      }
      return list;
    }
  },

  findOne: async (query: { id: string }): Promise<IChallenge | null> => {
    if (!isUsingMockDB) {
      return await MongooseChallengeModel.findOne({ id: query.id }).lean() as unknown as IChallenge | null;
    } else {
      const list = getMockTable('challenges') as IChallenge[];
      return list.find((c) => c.id === query.id) || null;
    }
  },

  create: async (data: Partial<IChallenge>): Promise<IChallenge> => {
    if (!isUsingMockDB) {
      const ch = new MongooseChallengeModel(data);
      const saved = await ch.save();
      return saved.toObject();
    } else {
      const list = getMockTable('challenges');
      const newCh = {
        _id: Math.random().toString(36).substring(2, 11),
        id: data.id || Math.random().toString(36).substring(2, 11),
        testCases: [],
        ...data
      } as IChallenge;
      list.push(newCh);
      saveMockDB();
      return newCh;
    }
  },

  delete: async (id: string): Promise<boolean> => {
    if (!isUsingMockDB) {
      const res = await MongooseChallengeModel.deleteOne({ id });
      return res.deletedCount > 0;
    } else {
      const list = getMockTable('challenges');
      const index = list.findIndex((c) => c.id === id);
      if (index !== -1) {
        list.splice(index, 1);
        saveMockDB();
        return true;
      }
      return false;
    }
  }
};
