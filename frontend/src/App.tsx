import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { AIChatProvider } from './context/AIChatContext';
import { Navbar } from './components/Navbar';
import { FloatingAIAssistant } from './components/FloatingAIAssistant';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Dashboard } from './pages/Dashboard';
import { LearnPortal } from './pages/LearnPortal';
import { AdminPanel } from './pages/AdminPanel';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AIChatProvider>
          <Router>
            <div className="flex flex-col min-h-screen bg-cosmic text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-200">
              <Navbar />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/learn/:language" element={<LearnPortal />} />
                  <Route path="/admin" element={<AdminPanel />} />
                </Routes>
              </div>
              <FloatingAIAssistant />
            </div>
          </Router>
        </AIChatProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
