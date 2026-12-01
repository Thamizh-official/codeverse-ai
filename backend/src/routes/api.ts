import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController.js';
import { handleAIRequest } from '../controllers/aiController.js';
import { runCode } from '../controllers/sandboxController.js';
import { getAnalytics, createAnnouncement } from '../controllers/adminController.js';
import { TutorialDB } from '../models/Tutorial.js';
import { ChallengeDB } from '../models/Challenge.js';
import { SubmissionDB } from '../models/Submission.js';
import { UserDB } from '../models/User.js';
import { authMiddleware, adminMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

// Authentication API
router.post('/auth/register', register);
router.post('/auth/login', login);
router.get('/auth/profile', authMiddleware, getProfile);

// AI Assistance API
router.post('/ai/assist', authMiddleware, handleAIRequest);

// Sandbox Execution API
router.post('/sandbox/run', runCode);

// Tutorials API
router.get('/tutorials', async (req, res) => {
  const { language, category } = req.query;
  const list = await TutorialDB.find({
    language: language as string,
    category: category as string
  });
  res.json(list);
});

router.get('/tutorials/:id', async (req, res) => {
  const tutorial = await TutorialDB.findOne({ id: req.params.id });
  if (!tutorial) {
    return res.status(404).json({ error: 'Tutorial not found' });
  }
  res.json(tutorial);
});

router.post('/tutorials', adminMiddleware, async (req, res) => {
  try {
    const tut = await TutorialDB.create(req.body);
    res.status(201).json(tut);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Challenges API
router.get('/challenges', async (req, res) => {
  const { language } = req.query;
  const list = await ChallengeDB.find({ language: language as string });
  res.json(list);
});

router.get('/challenges/:id', async (req, res) => {
  const ch = await ChallengeDB.findOne({ id: req.params.id });
  if (!ch) {
    return res.status(404).json({ error: 'Challenge not found' });
  }
  res.json(ch);
});

router.post('/challenges', adminMiddleware, async (req, res) => {
  try {
    const ch = await ChallengeDB.create(req.body);
    res.status(201).json(ch);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// User Stats / Progress update (gamification updates)
router.post('/user/progress', authMiddleware, async (req: any, res) => {
  try {
    const { xpGained, challengeId, quizId, language, stepIndex } = req.body;
    const user = await UserDB.findOne({ id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });

    let xp = (user.xp || 0) + (xpGained || 0);
    // 100 XP per level math
    let level = Math.floor(xp / 100) + 1;
    let badges = [...(user.badges || [])];

    // Award automatic badges based on milestones
    if (level >= 5 && !badges.some(b => b.id === 'badge-level5')) {
      badges.push({ id: 'badge-level5', name: 'Level 5 Scholar', icon: '🎓', date: new Date().toISOString() });
    }
    if (xp >= 500 && !badges.some(b => b.id === 'badge-xp500')) {
      badges.push({ id: 'badge-xp500', name: 'XP Dynamo', icon: '⚡', date: new Date().toISOString() });
    }

    // Update Language Roadmap Progress
    let roadmaps = [...(user.roadmaps || [])];
    if (language) {
      const idx = roadmaps.findIndex(r => r.language.toLowerCase() === language.toLowerCase());
      if (idx !== -1) {
        roadmaps[idx].currentStep = stepIndex !== undefined ? stepIndex : roadmaps[idx].currentStep;
        roadmaps[idx].progress = Math.min(100, Math.floor((roadmaps[idx].currentStep / 10) * 100)); // assumes 10 steps
      } else {
        roadmaps.push({ language, progress: 10, currentStep: 1 });
      }
    }

    const updated = await UserDB.update(req.user.id, { xp, level, badges, roadmaps });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Certificate Generation
router.post('/user/certificate', authMiddleware, async (req: any, res) => {
  try {
    const { language } = req.body;
    if (!language) return res.status(400).json({ error: 'Language is required' });

    const user = await UserDB.findOne({ id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const certId = `CERT-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const verifyCode = Math.random().toString(36).substring(2, 10).toUpperCase();

    const certs = [...(user.certificates || [])];
    if (certs.some(c => c.language.toLowerCase() === language.toLowerCase())) {
      return res.status(400).json({ error: `Certificate for ${language} already generated` });
    }

    certs.push({
      id: certId,
      language,
      date: new Date().toISOString().split('T')[0],
      verifyCode
    });

    // Add Special badge for certification
    const badges = [...(user.badges || [])];
    const badgeId = `badge-cert-${language.toLowerCase()}`;
    if (!badges.some(b => b.id === badgeId)) {
      badges.push({
        id: badgeId,
        name: `${language} Certified`,
        icon: '🏆',
        date: new Date().toISOString()
      });
    }

    const updated = await UserDB.update(req.user.id, { certificates: certs, badges });
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Leaderboard API
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await UserDB.findAll();
    const sorted = users
      .sort((a, b) => b.xp - a.xp)
      .slice(0, 10)
      .map((u, index) => ({
        rank: index + 1,
        name: u.name,
        level: u.level,
        xp: u.xp,
        streak: u.streak
      }));
    res.json(sorted);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin endpoints
router.get('/admin/analytics', adminMiddleware, getAnalytics);
router.post('/admin/announcements', adminMiddleware, createAnnouncement);

export default router;
