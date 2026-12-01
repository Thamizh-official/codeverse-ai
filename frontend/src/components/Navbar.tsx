import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Search, Sun, Moon, ChevronDown, LogOut, LayoutDashboard, Terminal, Flame, Cpu } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [search, setSearch] = useState('');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const navigate = useNavigate();

  const categories = [
    {
      name: 'Frontend',
      languages: [
        { name: 'HTML5', path: '/learn/html' },
        { name: 'CSS3', path: '/learn/css' },
        { name: 'JavaScript', path: '/learn/javascript' },
        { name: 'TypeScript', path: '/learn/typescript' },
        { name: 'React', path: '/learn/react' }
      ]
    },
    {
      name: 'Backend & DB',
      languages: [
        { name: 'Node.js', path: '/learn/nodejs' },
        { name: 'Express.js', path: '/learn/expressjs' },
        { name: 'Python', path: '/learn/python' },
        { name: 'SQL', path: '/learn/sql' },
        { name: 'PostgreSQL', path: '/learn/postgresql' }
      ]
    },
    {
      name: 'Systems & App',
      languages: [
        { name: 'Rust', path: '/learn/rust' },
        { name: 'Go', path: '/learn/go' },
        { name: 'Java', path: '/learn/java' },
        { name: 'C++', path: '/learn/cpp' },
        { name: 'Flutter', path: '/learn/flutter' }
      ]
    }
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/learn/${search.toLowerCase().trim()}`);
      setSearch('');
    }
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 text-white font-extrabold text-xl tracking-tight">
              <Cpu className="w-6 h-6 text-indigo-500" />
              <span>CodeVerse<span className="text-indigo-400 font-normal">AI</span></span>
            </Link>

            {/* Mega Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-2 text-sm font-medium transition-colors"
              >
                <span>Curriculum</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${megaMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Mega Menu dropdown */}
              {megaMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMegaMenuOpen(false)} />
                  <div className="absolute left-0 mt-2 w-[550px] bg-slate-950/95 border border-white/10 rounded-2xl p-6 shadow-2xl z-20 grid grid-cols-3 gap-6 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200">
                    {categories.map((cat, index) => (
                      <div key={index} className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">{cat.name}</h4>
                        <ul className="space-y-1.5">
                          {cat.languages.map((lang, lIdx) => (
                            <li key={lIdx}>
                              <Link
                                to={lang.path}
                                onClick={() => setMegaMenuOpen(false)}
                                className="text-sm text-slate-300 hover:text-white transition-colors block py-0.5"
                              >
                                {lang.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search languages e.g. Python, Rust..."
                className="w-full bg-slate-900/60 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:bg-slate-900/90 transition-all"
              />
              <Search className="absolute left-3.5 top-2.5 w-4.5 h-4.5 text-slate-500" />
            </div>
          </form>

          {/* Action buttons */}
          <div className="flex items-center gap-4">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 bg-slate-900/60 hover:bg-slate-800/60 rounded-xl border border-white/5 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                {/* Stats badge */}
                <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs px-2.5 py-1.5 rounded-xl">
                  <Flame className="w-4 h-4 text-amber-500 fill-amber-500/40" />
                  <span className="font-bold">{user.streak || 0}d Streak</span>
                </div>

                {/* Dashboard button */}
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 text-slate-300 hover:text-white px-3 py-2 text-sm font-medium transition-colors"
                >
                  <LayoutDashboard className="w-4.5 h-4.5" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>

                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1.5 text-purple-300 hover:text-purple-200 px-3 py-2 text-sm font-medium transition-colors"
                  >
                    <Terminal className="w-4.5 h-4.5" />
                    <span>Admin</span>
                  </Link>
                )}

                <button
                  onClick={logoutUser}
                  className="flex items-center gap-1.5 bg-slate-900/80 hover:bg-red-950/20 border border-white/10 hover:border-red-900/30 text-slate-300 hover:text-red-400 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer"
                >
                  <LogOut className="w-4.5 h-4.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-slate-300 hover:text-white text-sm font-medium px-4 py-2 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer border border-indigo-400/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
