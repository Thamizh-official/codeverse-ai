import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAIChat } from '../context/AIChatContext';
import { Terminal, Code2, Play, CheckCircle, ArrowRight, Sparkles, Award } from 'lucide-react';

interface TutorialTopic {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  content: string;
  codeExample: string;
  quiz?: Array<{ question: string; options: string[]; answer: number }>;
}

export const LearnPortal: React.FC = () => {
  const { language } = useParams<{ language: string }>();
  const { updateUserStats, addCertificate } = useAuth();
  const { setIsOpen: setAIChatOpen, sendMessage: sendAIMessage } = useAIChat();
  const navigate = useNavigate();

  const langName = (language || 'javascript').toLowerCase();
  
  const [topics, setTopics] = useState<TutorialTopic[]>([]);
  const [activeTopicIdx, setActiveTopicIdx] = useState(0);
  const [code, setCode] = useState('');
  const [consoleOutput, setConsoleOutput] = useState('Console ready. Write code and click "Run".');
  const [loadingCode, setLoadingCode] = useState(false);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState<number | null>(null);
  const [quizCorrect, setQuizCorrect] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<'tutorial' | 'playground' | 'quiz' | 'roadmap'>('tutorial');

  // Hardcoded syllabus roadmaps depending on the language
  const roadmapSteps = [
    { title: 'Variables & Constants', desc: 'Declare data spaces' },
    { title: 'Data Structures', desc: 'Lists, maps, and key structures' },
    { title: 'Control Structures', desc: 'If/else conditions & loops' },
    { title: 'Functions & Methods', desc: 'Encapsulate repeatable logic' },
    { title: 'Asynchronous Logic', desc: 'Promises, Async/Await' },
    { title: 'Error Handlers', desc: 'Try/catch exception patterns' },
    { title: 'APIs & Server Requests', desc: 'REST endpoints parsing' },
    { title: 'Database Connectivity', desc: 'Mongoose & SQL setups' },
    { title: 'Testing Implementations', desc: 'Unit testing foundations' },
    { title: 'Deployment pipeline', desc: 'Cloud release structures' }
  ];

  // Fetch tutorial data
  useEffect(() => {
    const fetchTutorials = async () => {
      try {
        const res = await fetch(`/api/tutorials?language=${langName}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setTopics(data);
            setCode(data[0].codeExample || '// Write code here');
          } else {
            // Seed mock local data if database hasn't seeded yet
            const fallback: TutorialTopic[] = [
              {
                id: `${langName}-step1`,
                title: 'Variables & Types',
                difficulty: 'Beginner',
                content: `Welcome to ${langName.toUpperCase()} course! Let's explore declaring variables. Variables store values that can change. Declare immutable items using constants.`,
                codeExample: langName === 'python' 
                  ? `message = "Hello from CodeVerse Python!"\nprint(message)`
                  : `const message = "Hello from CodeVerse JS!";\nconsole.log(message);`,
                quiz: [
                  {
                    question: `Which keyword declares an immutable variable in JavaScript?`,
                    options: ['let', 'const', 'var', 'def'],
                    answer: 1
                  }
                ]
              },
              {
                id: `${langName}-step2`,
                title: 'Conditionals & Flow',
                difficulty: 'Beginner',
                content: `Control flow uses branching conditions. If-else statements decide paths dynamically.`,
                codeExample: langName === 'python'
                  ? `score = 85\nif score >= 50:\n    print("Passed!")\nelse:\n    print("Failed")`
                  : `const score = 85;\nif (score >= 50) {\n  console.log("Passed!");\n} else {\n  console.log("Failed");\n}`,
                quiz: [
                  {
                    question: `What value will evaluate to true?`,
                    options: ['0', 'false', '85', 'null'],
                    answer: 2
                  }
                ]
              }
            ];
            setTopics(fallback);
            setCode(fallback[0].codeExample);
          }
        }
      } catch (err) {
        console.error('Failed to retrieve course data', err);
      }
    };
    fetchTutorials();
    setQuizSelectedAnswer(null);
    setQuizCorrect(null);
  }, [langName]);

  const activeTopic = topics[activeTopicIdx];

  const handleRunCode = async () => {
    setLoadingCode(true);
    setConsoleOutput('Executing code on secure CodeVerse Sandbox VM...');
    try {
      const res = await fetch('/api/sandbox/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: langName, code })
      });
      if (res.ok) {
        const data = await res.json();
        setConsoleOutput(data.output);
      } else {
        setConsoleOutput('Error compiling code. Sandbox failed.');
      }
    } catch (e) {
      setConsoleOutput('Sandbox offline. Verify connection.');
    } finally {
      setLoadingCode(false);
    }
  };

  const handleQuizSubmit = async () => {
    if (!activeTopic?.quiz || quizSelectedAnswer === null) return;
    const correct = activeTopic.quiz[0].answer === quizSelectedAnswer;
    setQuizCorrect(correct);

    if (correct) {
      // Award XP
      await updateUserStats(15, langName, activeTopicIdx + 1);
    }
  };

  const triggerAIChat = (feature: string) => {
    setAIChatOpen(true);
    sendAIMessage(`Help me with my active code compiler.`, feature, code);
  };

  const handleClaimCertificate = async () => {
    const cert = await addCertificate(langName.toUpperCase());
    if (cert) {
      alert(`Congratulations! You are officially certified in ${langName.toUpperCase()}`);
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-cosmic flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar Topics */}
      <aside className="w-full md:w-64 border-r border-white/5 bg-slate-950/40 p-4 space-y-4 flex-shrink-0">
        <div className="pb-3 border-b border-white/5">
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400">Active Syllabus</span>
          <h2 className="text-base font-extrabold text-white capitalize">{langName} Core</h2>
        </div>

        <nav className="space-y-1">
          {topics.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveTopicIdx(idx);
                setCode(t.codeExample);
                setQuizSelectedAnswer(null);
                setQuizCorrect(null);
                setActiveTab('tutorial');
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all ${
                activeTopicIdx === idx
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="truncate">{t.title}</span>
              <span className="text-[9px] uppercase opacity-70">{t.difficulty}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Navigation Tabs */}
        <div className="bg-slate-950/20 border-b border-white/5 px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex gap-2">
            {(['tutorial', 'playground', 'quiz', 'roadmap'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-xs px-4 py-2 rounded-lg font-bold uppercase tracking-wider transition-colors ${
                  activeTab === tab
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => triggerAIChat('explainer')}
              className="bg-slate-900/60 hover:bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Explain</span>
            </button>
            <button
              onClick={() => triggerAIChat('optimizer')}
              className="bg-slate-900/60 hover:bg-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded-lg border border-white/5 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Optimize</span>
            </button>
          </div>
        </div>

        {/* Tab Panel contents */}
        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'tutorial' && activeTopic && (
            <div className="max-w-3xl space-y-6">
              <h1 className="text-2xl font-extrabold text-white">{activeTopic.title}</h1>
              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{activeTopic.content}</p>
              
              <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Code Syntax Blueprint</h4>
                <pre className="code-editor-font text-xs text-slate-200 bg-slate-950 p-4 rounded-lg overflow-x-auto">
                  {activeTopic.codeExample}
                </pre>
              </div>

              <button
                onClick={() => setActiveTab('playground')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-3 rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5 cursor-pointer border border-indigo-400/20"
              >
                <span>Launch Playground Sandbox</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'playground' && (
            <div className="h-full flex flex-col lg:flex-row gap-6">
              {/* Code Editor */}
              <div className="flex-1 flex flex-col border border-white/10 rounded-2xl overflow-hidden bg-slate-950 shadow-2xl">
                <div className="bg-slate-900 px-4 py-2 border-b border-white/5 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1">
                    <Code2 className="w-4 h-4 text-indigo-400" />
                    <span>codeverse_sandbox.{langName === 'python' ? 'py' : 'js'}</span>
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={handleRunCode}
                      disabled={loadingCode}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>{loadingCode ? 'Running...' : 'Run'}</span>
                    </button>
                  </div>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="flex-1 w-full bg-slate-950 p-4 text-xs text-slate-200 code-editor-font focus:outline-none resize-none min-h-[300px]"
                />
              </div>

              {/* Output Console */}
              <div className="w-full lg:w-96 flex flex-col border border-white/10 rounded-2xl overflow-hidden bg-slate-950 shadow-2xl">
                <div className="bg-slate-900 px-4 py-2 border-b border-white/5 flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Terminal className="w-4 h-4 text-indigo-400" />
                  <span>Sandbox console output</span>
                </div>
                <pre className="flex-1 p-4 bg-slate-950 text-xs text-indigo-300 overflow-y-auto whitespace-pre-wrap code-editor-font min-h-[150px]">
                  {consoleOutput}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'quiz' && activeTopic?.quiz && (
            <div className="max-w-xl space-y-6">
              <h2 className="text-xl font-extrabold text-white">Concept Verification Quiz</h2>
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-white/5 space-y-6">
                <p className="text-sm font-bold text-white leading-relaxed">{activeTopic.quiz[0].question}</p>
                <div className="space-y-3">
                  {activeTopic.quiz[0].options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      onClick={() => {
                        setQuizSelectedAnswer(oIdx);
                        setQuizCorrect(null);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold border transition-all ${
                        quizSelectedAnswer === oIdx
                          ? 'bg-indigo-600/10 border-indigo-500 text-white'
                          : 'bg-slate-950/60 border-white/5 hover:border-white/10 text-slate-300'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <div className="pt-4 flex items-center gap-4">
                  <button
                    onClick={handleQuizSubmit}
                    disabled={quizSelectedAnswer === null}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-bold px-6 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Submit Answer
                  </button>

                  {quizCorrect === true && (
                    <span className="text-xs text-green-400 font-bold flex items-center gap-1.5 animate-bounce">
                      <CheckCircle className="w-4 h-4" />
                      <span>Correct! +15 XP Gained</span>
                    </span>
                  )}
                  {quizCorrect === false && (
                    <span className="text-xs text-red-400 font-bold flex items-center gap-1.5">
                      <span>Incorrect. Try again!</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roadmap' && (
            <div className="max-w-4xl space-y-8">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-indigo-600/10 border border-indigo-500/20 p-6 rounded-2xl">
                <div className="flex items-center gap-3">
                  <Award className="w-8 h-8 text-indigo-400" />
                  <div>
                    <h3 className="text-base font-bold text-white capitalize">{langName} Graduation Certificate</h3>
                    <p className="text-xs text-slate-400">Finish all tasks to unlock verified certification.</p>
                  </div>
                </div>
                <button
                  onClick={handleClaimCertificate}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer shadow-lg shadow-indigo-600/25 border border-indigo-400/20 transition-all shrink-0"
                >
                  Request Certificate
                </button>
              </div>

              {/* Vertical timeline roadmaps layout */}
              <div className="relative border-l border-white/5 pl-6 ml-3 space-y-8">
                {roadmapSteps.map((step, idx) => {
                  const completed = idx < activeTopicIdx + 1;
                  return (
                    <div key={idx} className="relative">
                      {/* Timeline dot */}
                      <span className={`absolute -left-[31px] w-4.5 h-4.5 rounded-full border-4 border-slate-950 flex items-center justify-center ${
                        completed ? 'bg-green-400' : 'bg-slate-800'
                      }`} />
                      <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 max-w-md">
                        <span className="text-[9px] font-bold text-indigo-400 block uppercase">Phase {idx + 1}</span>
                        <h4 className="text-xs font-bold text-white mt-0.5">{step.title}</h4>
                        <p className="text-[10px] text-slate-500 mt-1">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
