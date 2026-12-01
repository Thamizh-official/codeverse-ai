import mongoose from 'mongoose';
import { isUsingMockDB, getMockTable, saveMockDB } from '../config/db.js';

export interface ITutorial {
  _id?: string;
  id: string; // friendly id e.g. "html-intro"
  language: string;
  category: 'frontend' | 'backend' | 'database' | 'mobile' | 'systems' | 'data-science';
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  content: string;
  codeExample?: string;
  quiz?: Array<{ question: string; options: string[]; answer: number }>;
}

const TutorialSchema = new mongoose.Schema<ITutorial>({
  id: { type: String, required: true, unique: true },
  language: { type: String, required: true },
  category: { type: String, enum: ['frontend', 'backend', 'database', 'mobile', 'systems', 'data-science'], required: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  content: { type: String, required: true },
  codeExample: String,
  quiz: [
    {
      question: String,
      options: [String],
      answer: Number
    }
  ]
});

const MongooseTutorialModel = mongoose.models.Tutorial || mongoose.model<ITutorial>('Tutorial', TutorialSchema);

export const TutorialDB = {
  find: async (query: { language?: string; category?: string }): Promise<ITutorial[]> => {
    if (!isUsingMockDB) {
      return await MongooseTutorialModel.find(query).lean() as unknown as ITutorial[];
    } else {
      let list = getMockTable('tutorials') as ITutorial[];
      if (query.language) {
        list = list.filter((t) => t.language.toLowerCase() === query.language?.toLowerCase());
      }
      if (query.category) {
        list = list.filter((t) => t.category.toLowerCase() === query.category?.toLowerCase());
      }
      return list;
    }
  },

  findOne: async (query: { id: string }): Promise<ITutorial | null> => {
    if (!isUsingMockDB) {
      return await MongooseTutorialModel.findOne({ id: query.id }).lean() as unknown as ITutorial | null;
    } else {
      const list = getMockTable('tutorials') as ITutorial[];
      return list.find((t) => t.id === query.id) || null;
    }
  },

  create: async (data: Partial<ITutorial>): Promise<ITutorial> => {
    if (!isUsingMockDB) {
      const tut = new MongooseTutorialModel(data);
      const saved = await tut.save();
      return saved.toObject();
    } else {
      const list = getMockTable('tutorials');
      const newTut = {
        _id: Math.random().toString(36).substring(2, 11),
        id: data.id || Math.random().toString(36).substring(2, 11),
        quiz: [],
        ...data
      } as ITutorial;
      list.push(newTut);
      saveMockDB();
      return newTut;
    }
  },

  delete: async (id: string): Promise<boolean> => {
    if (!isUsingMockDB) {
      const res = await MongooseTutorialModel.deleteOne({ id });
      return res.deletedCount > 0;
    } else {
      const list = getMockTable('tutorials');
      const index = list.findIndex((t) => t.id === id);
      if (index !== -1) {
        list.splice(index, 1);
        saveMockDB();
        return true;
      }
      return false;
    }
  }
};
