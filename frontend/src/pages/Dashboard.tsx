import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Award, Flame, Zap, Award as CertIcon, Sparkles, BookOpen, ChevronRight, User as UserIcon, RefreshCw, BarChart2 } from 'lucide-react';

interface LeaderboardUser {
  rank: number;
  name: string;
  level: number;
  xp: number;
  streak: number;
}

export const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  const fetchLeaderboard = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data);
      }
    } catch (e) {
      console.error('Failed to load leaderboard', e);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchLeaderboard();
  }, [token]);

  if (!user) {
    return (
      <div className="min-h-screen bg-cosmic flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading user dashboard profile...</div>
      </div>
    );
  }

  // XP calculation
  const nextLevelXP = 100;
  const currentXPInLevel = user.xp % 100;
  const progressPercent = Math.min(100, Math.floor((currentXPInLevel / nextLevelXP) * 100));

  return (
    <div className="min-h-screen bg-cosmic py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Welcome Banner */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-indigo-500/10 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-indigo-600/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
                <span>Welcome back, {user.name}!</span>
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              </h1>
              <p className="text-xs text-slate-400 mt-1">Role: {user.role === 'admin' ? 'Administrator' : 'Developer Scholar'}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-black text-white flex items-center justify-center gap-1">
                <Flame className="w-6 h-6 text-amber-500 fill-amber-500/20" />
                <span>{user.streak || 0}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Streak Days</span>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-white flex items-center justify-center gap-1">
                <Zap className="w-6 h-6 text-indigo-400" />
                <span>{user.xp || 0}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total XP</span>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-white">
                <span>{user.level || 1}</span>
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Level</span>
            </div>
          </div>
        </div>

        {/* Learning Stats / Level Bar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Level progress bar */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <BarChart2 className="w-4.5 h-4.5 text-indigo-400" />
                  <span>Level Progress Tracker</span>
                </h3>
                <span className="text-xs text-slate-400 font-medium">
                  {currentXPInLevel} / {nextLevelXP} XP to Level {(user.level || 1) + 1}
                </span>
              </div>
              <div className="w-full bg-slate-900/80 rounded-full h-3 overflow-hidden border border-white/5">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-cyan-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">Practice quizzes and coding challenges to gain 15 XP per submission.</p>
            </div>

            {/* Recommended Roadmaps / Active curriculum */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-indigo-400" />
                  <span>Active Roadmaps</span>
                </h3>
                <Link to="/learn/javascript" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                  Browse catalog
                </Link>
              </div>

              {user.roadmaps && user.roadmaps.length > 0 ? (
                <div className="space-y-4">
                  {user.roadmaps.map((road, idx) => (
                    <div key={idx} className="bg-slate-900/40 p-4 rounded-xl border border-white/5 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">{road.language} Pathway</span>
                        <div className="text-sm font-bold text-white">Milestone Step {road.currentStep || 1}</div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs font-black text-white">{road.progress || 0}%</span>
                          <p className="text-[10px] text-slate-500">Progress</p>
                        </div>
                        <Link
                          to={`/learn/${road.language.toLowerCase()}`}
                          className="bg-indigo-600/80 hover:bg-indigo-600 text-white p-2 rounded-lg transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900/40 p-8 rounded-xl border border-dashed border-white/10 text-center space-y-4">
                  <span className="text-xs text-slate-500">You do not have any active learning roadmaps yet.</span>
                  <div>
                    <Link
                      to="/learn/javascript"
                      className="bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors"
                    >
                      Start JavaScript Course
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Badges Locker shelf */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Award className="w-4.5 h-4.5 text-indigo-400" />
                <span>Unlocked Achievements Badge Shelf</span>
              </h3>

              {user.badges && user.badges.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {user.badges.map((badge, idx) => (
                    <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-white/5 text-center flex flex-col items-center gap-2">
                      <span className="text-3xl">{badge.icon || '🏅'}</span>
                      <span className="text-xs font-bold text-white block truncate w-full">{badge.name}</span>
                      <span className="text-[9px] text-slate-500">{new Date(badge.date).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900/40 p-8 rounded-xl border border-dashed border-white/10 text-center text-xs text-slate-500">
                  Earn achievements by reaching Level 5, coding 10 days straight, or completing roadmaps.
                </div>
              )}
            </div>

            {/* Certificate generator locker */}
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <CertIcon className="w-4.5 h-4.5 text-indigo-400" />
                <span>Completed Certificates Locker</span>
              </h3>

              {user.certificates && user.certificates.length > 0 ? (
                <div className="space-y-3">
                  {user.certificates.map((cert, idx) => (
                    <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🏆</span>
                        <div>
                          <div className="text-xs font-black uppercase text-indigo-400">{cert.language} Certification</div>
                          <span className="text-[10px] text-slate-500 block">ID: {cert.id} | Verified Code: {cert.verifyCode}</span>
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 font-medium">Issued: {cert.date}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900/40 p-8 rounded-xl border border-dashed border-white/10 text-center text-xs text-slate-500">
                  Finish a syllabus roadmap and claim your professional cryptographic certificate here.
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Leaderboards */}
          <div className="space-y-8">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <UserIcon className="w-4.5 h-4.5 text-indigo-400" />
                  <span>Global Leaderboard</span>
                </h3>
                <button
                  onClick={fetchLeaderboard}
                  disabled={refreshing}
                  className="p-1 hover:bg-white/5 rounded text-slate-400 hover:text-white transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>

              <div className="space-y-3.5">
                {leaderboard.map((leader, idx) => (
                  <div
                    key={idx}
                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-colors ${
                      leader.name === user.name
                        ? 'bg-indigo-600/20 border-indigo-500/30'
                        : 'bg-slate-900/40 border-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`text-xs font-extrabold w-5 text-center ${
                        idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : idx === 2 ? 'text-amber-600' : 'text-slate-500'
                      }`}>
                        #{leader.rank}
                      </span>
                      <div>
                        <span className="text-xs font-bold text-white block">{leader.name}</span>
                        <span className="text-[9px] text-slate-500">Level {leader.level}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black text-indigo-300">{leader.xp} XP</span>
                      <p className="text-[9px] text-slate-500">{leader.streak}d streak</p>
                    </div>
                  </div>
                ))}
                {leaderboard.length === 0 && (
                  <div className="text-center text-xs text-slate-500 py-4">No active scholars.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
