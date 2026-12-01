import { Request, Response } from 'express';
import { UserDB } from '../models/User.js';
import { TutorialDB } from '../models/Tutorial.js';
import { ChallengeDB } from '../models/Challenge.js';
import { SubmissionDB } from '../models/Submission.js';
import { getMockTable, saveMockDB, isUsingMockDB } from '../config/db.js';

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const users = await UserDB.findAll();
    const tutorials = await TutorialDB.find({});
    const challenges = await ChallengeDB.find({});

    let totalSubmissions = 0;
    if (!isUsingMockDB) {
      // For real MongoDB, we can count total records, or retrieve list and get length
      const submissions = await SubmissionDB.find({});
      totalSubmissions = submissions.length;
    } else {
      totalSubmissions = getMockTable('submissions').length;
    }

    const totalXP = users.reduce((sum, u) => sum + (u.xp || 0), 0);
    const avgLevel = users.length > 0 ? (users.reduce((sum, u) => sum + (u.level || 1), 0) / users.length).toFixed(1) : '1.0';

    return res.status(200).json({
      totalUsers: users.length,
      totalTutorials: tutorials.length,
      totalChallenges: challenges.length,
      totalSubmissions,
      avgLevel,
      totalXP,
      popularLanguages: ['JavaScript', 'Python', 'Rust', 'HTML', 'Go'],
      dailyActiveUsers: Math.min(users.length, 12) // Simulated DAU
    });
  } catch (err: any) {
    console.error('Analytics fetch error:', err);
    return res.status(500).json({ error: 'Server error retrieving analytics' });
  }
};

export const createAnnouncement = async (req: Request, res: Response) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const announcements = getMockTable('announcements');
    const newAnn = {
      id: Math.random().toString(36).substring(2, 11),
      title,
      content,
      date: new Date().toISOString()
    };

    announcements.push(newAnn);
    saveMockDB();

    return res.status(201).json({ success: true, announcement: newAnn });
  } catch (err: any) {
    console.error('Create announcement error:', err);
    return res.status(500).json({ error: 'Server error publishing announcement' });
  }
};
