import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { QuizProvider } from './context/QuizContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home           from './pages/Home';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import Dashboard      from './pages/Dashboard';
import GenerateQuiz   from './pages/GenerateQuiz';
import PlayQuiz       from './pages/PlayQuiz';
import ResultsPage    from './pages/ResultsPage';
import LeaderboardPage from './pages/LeaderboardPage';

export default function App() {
  return (
    <AuthProvider>
      <QuizProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/"            element={<Home />} />
            <Route path="/login"       element={<LoginPage />} />
            <Route path="/register"    element={<RegisterPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />

            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/generate"  element={<ProtectedRoute><GenerateQuiz /></ProtectedRoute>} />
            <Route path="/play"      element={<ProtectedRoute><PlayQuiz /></ProtectedRoute>} />
            <Route path="/results"   element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </QuizProvider>
    </AuthProvider>
  );
}
