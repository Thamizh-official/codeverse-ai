import { Link } from 'react-router-dom';
import { Sparkles, Terminal, Code2, Zap, Shield, ChevronRight, Play, ArrowRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const languagesList = [
    { name: 'JavaScript', desc: 'The language of the web', color: 'border-yellow-500/20 text-yellow-400', path: '/learn/javascript' },
    { name: 'Python', desc: 'AI, data science & automation', color: 'border-blue-500/20 text-blue-400', path: '/learn/python' },
    { name: 'Rust', desc: 'High-speed systems stability', color: 'border-orange-500/20 text-orange-400', path: '/learn/rust' },
    { name: 'React', desc: 'Premium user interface design', color: 'border-cyan-500/20 text-cyan-400', path: '/learn/react' },
    { name: 'GoLang', desc: 'Cloud native & backend scaling', color: 'border-teal-500/20 text-teal-400', path: '/learn/go' },
    { name: 'C++', desc: 'High-performance engine builder', color: 'border-purple-500/20 text-purple-400', path: '/learn/cpp' }
  ];

  const aiToolsList = [
    { title: 'AI Code Explainer', desc: 'Breaks down complex modules line-by-line.', icon: Sparkles },
    { title: 'AI Bug Detector', desc: 'Spots compilation errors and suggests immediate patches.', icon: Shield },
    { title: 'AI Code Optimizer', desc: 'Re-factors algorithms for time and memory speed.', icon: Zap },
    { title: 'AI Programming Tutor', desc: 'Provides real-time interactive mentoring assistance.', icon: Code2 }
  ];

  return (
    <div className="min-h-screen bg-cosmic flex flex-col transition-colors duration-300">
      {/* Hero Banner */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs px-3.5 py-1.5 rounded-full mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-semibold">Next-Gen AI Learning Platform v2.0</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Master Programming. <br />
            Guided by <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-indigo-500 bg-clip-text text-transparent">Contextual AI.</span>
          </h1>

          <p className="max-w-2xl mx-auto text-slate-400 text-base sm:text-lg mb-8 leading-relaxed">
            CodeVerse AI combines the easy navigation of classic documentation platforms with live-code playgrounds, sandboxed compilers, and twelve specialized AI programming agents.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-8 py-3.5 rounded-xl shadow-xl shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer border border-indigo-400/20"
            >
              <span>Start Learning Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/learn/javascript"
              className="w-full sm:w-auto bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 hover:text-white font-medium px-8 py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-slate-300" />
              <span>Launch Sandbox</span>
            </Link>
          </div>
        </div>

        {/* Ambient glow decoration */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      </section>

      {/* Languages Grid Section */}
      <section className="py-16 bg-slate-950/40 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">Explore 100+ Languages</h2>
              <p className="text-slate-400 text-sm">Select a course to start your gamified roadmap path.</p>
            </div>
            <Link to="/learn/javascript" className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold flex items-center gap-1 mt-4 md:mt-0 transition-colors">
              <span>View Catalog</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {languagesList.map((lang, idx) => (
              <Link
                key={idx}
                to={lang.path}
                className="glass-card p-6 flex flex-col justify-between group cursor-pointer border border-white/5 rounded-2xl relative overflow-hidden"
              >
                <div>
                  <div className={`inline-block border rounded-xl px-2.5 py-1 text-xs font-bold mb-4 ${lang.color}`}>
                    {lang.name}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{lang.name} Learning Suite</h3>
                  <p className="text-slate-400 text-xs leading-relaxed mb-4">{lang.desc}</p>
                </div>
                <div className="text-indigo-400 group-hover:text-indigo-300 text-xs font-semibold flex items-center gap-1 transition-colors">
                  <span>Enter Playground</span>
                  <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* AI Features Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-white mb-4">Integrate Advanced Copilot Agents</h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              We did not copy plain tutorials. CodeVerse AI gives you twelve dedicated tools that read your active compiler window to review, improve, and tutor.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiToolsList.map((ai, idx) => {
              const Icon = ai.icon;
              return (
                <div key={idx} className="glass-card p-6 border border-white/5 rounded-2xl">
                  <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{ai.title}</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">{ai.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Editor Promo Banner */}
      <section className="pb-24 pt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-indigo-500/20 overflow-hidden relative glow-indigo flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center gap-1.5 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs px-3 py-1 rounded-full font-semibold">
                <Terminal className="w-3.5 h-3.5" />
                <span>Web-Based Sandboxed Compilers</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Write Code. Run It. Securely.</h2>
              <p className="text-slate-400 text-xs leading-relaxed">
                Compile client-side codes directly in your browser. Python, Rust, and Go run safely inside our server VM. Get instant output errors mapped with AI debugging advice.
              </p>
              <div className="flex gap-4">
                <Link
                  to="/register"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-6 py-3 rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/25"
                >
                  Create Student Profile
                </Link>
              </div>
            </div>

            {/* Simulated Live Code Mock */}
            <div className="w-full lg:w-[450px] bg-slate-950 border border-white/10 rounded-2xl overflow-hidden font-mono shadow-2xl">
              <div className="bg-slate-900 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 bg-red-500 rounded-full" />
                  <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                  <div className="w-3 h-3 bg-green-500 rounded-full" />
                </div>
                <span className="text-[10px] text-slate-500">app.js - CodeVerse Live</span>
              </div>
              <div className="p-4 text-xs text-slate-300 space-y-1">
                <p><span className="text-pink-400">const</span> codeVerse = <span className="text-pink-400">require</span>(<span className="text-green-300">"codeverse"</span>);</p>
                <p><span className="text-pink-400">const</span> tutor = codeVerse.getAITutor();</p>
                <p>&nbsp;</p>
                <p>tutor.on(<span className="text-green-300">"question"</span>, (q) =&gt; &#123;</p>
                <p>&nbsp;&nbsp;console.log(<span className="text-green-300">"AI Answer Ready!"</span>);</p>
                <p>&#125;);</p>
                <p>&nbsp;</p>
                <p><span className="text-slate-500">// Run output is compiled instantly</span></p>
                <p>tutor.ask(<span className="text-green-300">"How to explain recursion?"</span>);</p>
              </div>
              <div className="bg-slate-900/60 p-3 border-t border-white/5 text-[10px] text-indigo-400 flex items-center justify-between">
                <span>Console: Ready</span>
                <span className="bg-indigo-600 text-white px-2 py-0.5 rounded font-sans font-bold text-[9px] scale-95">RUN</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gamification Grid */}
      <section className="py-16 bg-slate-950/20 border-t border-white/5 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">100+</div>
              <div className="text-slate-400 text-xs">Supported Languages</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">12+</div>
              <div className="text-slate-400 text-xs">AI Agents Tools</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">100k+</div>
              <div className="text-slate-400 text-xs">Daily Coding Challenges</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white mb-2">Instant</div>
              <div className="text-slate-400 text-xs">Sandbox Executions</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
