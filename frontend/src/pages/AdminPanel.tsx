import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, BarChart2, MessageSquare, PlusCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface Analytics {
  totalUsers: number;
  totalTutorials: number;
  totalChallenges: number;
  totalSubmissions: number;
  avgLevel: string;
  totalXP: number;
  popularLanguages: string[];
  dailyActiveUsers: number;
}

export const AdminPanel: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchAnalytics = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      } else {
        setErrorMsg('Failed to load admin analytics reports.');
      }
    } catch (e) {
      console.error(e);
      setErrorMsg('Server connection failure.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchAnalytics();
  }, [token, user]);

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) {
      setErrorMsg('Announcement title and content cannot be blank.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: annTitle, content: annContent })
      });

      if (res.ok) {
        setSuccessMsg('Announcement successfully published to all students!');
        setAnnTitle('');
        setAnnContent('');
      } else {
        setErrorMsg('Failed to post announcement.');
      }
    } catch (err) {
      setErrorMsg('API communication error.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cosmic flex items-center justify-center text-slate-400">
        Loading administrator dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cosmic py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header banner */}
        <div className="bg-purple-950/20 border border-purple-500/20 p-6 rounded-3xl flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-600 rounded-2xl flex items-center justify-center text-white">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Administrator Control Panel</h1>
            <p className="text-xs text-purple-300/80">Manage educational content, platform metrics, and broadcast news.</p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-4 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Stats Grid */}
        {analytics && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-bold tracking-wider">Total Registrations</span>
                <Users className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{analytics.totalUsers}</div>
              <p className="text-[10px] text-slate-500">Active students profiles</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-bold tracking-wider">Exercises Tested</span>
                <BarChart2 className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{analytics.totalSubmissions}</div>
              <p className="text-[10px] text-slate-500">Submissions verified in VM</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-bold tracking-wider">Course Lessons</span>
                <PlusCircle className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{analytics.totalTutorials}</div>
              <p className="text-[10px] text-slate-500">Tutorial topics live</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] uppercase font-bold tracking-wider">Avg Scholar Level</span>
                <Shield className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-black text-white">{analytics.avgLevel}</div>
              <p className="text-[10px] text-slate-500">XP distribution quotient</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Post announcement form */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-4.5 h-4.5 text-indigo-400" />
              <span>Broadcast System Announcement</span>
            </h3>

            {successMsg && (
              <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-3 rounded-xl">
                {successMsg}
              </div>
            )}

            <form onSubmit={handlePostAnnouncement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  value={annTitle}
                  onChange={e => setAnnTitle(e.target.value)}
                  placeholder="e.g. New Rust Advanced Challenges released!"
                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Content</label>
                <textarea
                  value={annContent}
                  onChange={e => setAnnContent(e.target.value)}
                  placeholder="Broadcast description text..."
                  rows={4}
                  className="w-full bg-slate-900/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-650 resize-none"
                />
              </div>

              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-colors cursor-pointer"
              >
                Broadcast Announcement
              </button>
            </form>
          </div>

          {/* Popular courses leaderboard */}
          <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <RefreshCw className="w-4.5 h-4.5 text-indigo-400" />
              <span>Language Registrations</span>
            </h3>

            {analytics && (
              <div className="space-y-3">
                {analytics.popularLanguages.map((lang, idx) => (
                  <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{lang} Path</span>
                    <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold px-2 py-1 rounded">
                      Active Curriculum
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
