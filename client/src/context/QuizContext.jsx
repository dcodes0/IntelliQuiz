import { createContext, useContext, useState, useCallback } from 'react';

const QuizContext = createContext(null);

const STORAGE_KEY = 'qf_quiz';

function loadSaved() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
  catch { return null; }
}

export function QuizProvider({ children }) {
  const [state, setState] = useState(loadSaved);


  const startQuiz = useCallback((questions, config) => {
    const next = { questions, answers: new Array(questions.length).fill(null), currentIndex: 0, config };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setState(next);
  }, []);

  const setAnswer = useCallback((index, answer) => {
    setState(prev => {
      const answers = [...prev.answers];
      answers[index] = answer;
      const next = { ...prev, answers };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const goToQuestion = useCallback((index) => {
    setState(prev => {
      const next = { ...prev, currentIndex: index };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const resetQuiz = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(null);
  }, []);

  return (
    <QuizContext.Provider value={{ state, startQuiz, setAnswer, goToQuestion, resetQuiz }}>
      {children}
    </QuizContext.Provider>
  );
}

export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) throw new Error('useQuiz must be used inside <QuizProvider>');
  return ctx;
}
