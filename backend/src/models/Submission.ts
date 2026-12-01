import mongoose from 'mongoose';
import { isUsingMockDB, getMockTable, saveMockDB } from '../config/db.js';

export interface ISubmission {
  _id?: string;
  userId: string;
  itemId: string; // tutorial id or challenge id
  type: 'tutorial-exercise' | 'challenge';
  language: string;
  code: string;
  status: 'success' | 'failed';
  output: string;
  timestamp: string;
}

const SubmissionSchema = new mongoose.Schema<ISubmission>({
  userId: { type: String, required: true },
  itemId: { type: String, required: true },
  type: { type: String, enum: ['tutorial-exercise', 'challenge'], required: true },
  language: { type: String, required: true },
  code: { type: String, required: true },
  status: { type: String, enum: ['success', 'failed'], required: true },
  output: String,
  timestamp: { type: String, default: () => new Date().toISOString() }
});

const MongooseSubmissionModel = mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);

export const SubmissionDB = {
  find: async (query: { userId?: string; itemId?: string }): Promise<ISubmission[]> => {
    if (!isUsingMockDB) {
      return await MongooseSubmissionModel.find(query).lean() as unknown as ISubmission[];
    } else {
      let list = getMockTable('submissions') as ISubmission[];
      if (query.userId) {
        list = list.filter((s) => s.userId === query.userId);
      }
      if (query.itemId) {
        list = list.filter((s) => s.itemId === query.itemId);
      }
      return list;
    }
  },

  create: async (data: Partial<ISubmission>): Promise<ISubmission> => {
    if (!isUsingMockDB) {
      const sub = new MongooseSubmissionModel(data);
      const saved = await sub.save();
      return saved.toObject();
    } else {
      const list = getMockTable('submissions');
      const newSub = {
        _id: Math.random().toString(36).substring(2, 11),
        timestamp: new Date().toISOString(),
        ...data
      } as ISubmission;
      list.push(newSub);
      saveMockDB();
      return newSub;
    }
  }
};
