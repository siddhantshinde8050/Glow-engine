import React, { useState } from 'react';
import Landing from './components/Landing';
import Quiz from './components/Quiz';
import Results from './components/Results';

function App() {
  const [view, setView] = useState('landing'); // 'landing', 'quiz', 'results'
  const [quizAnswers, setQuizAnswers] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);

  const startQuiz = (initialCategory = null) => {
    setQuizAnswers(initialCategory ? { category: initialCategory } : {});
    setView('quiz');
  };

  const finishQuiz = async (answers) => {
    setQuizAnswers(answers);
    setLoading(true);
    setView('results');
    try {
      const res = await fetch('http://localhost:3000/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(answers)
      });
      const data = await res.json();
      setRecommendations(data);
    } catch (e) {
      console.error(e);
      setRecommendations({ error: 'Failed to fetch' });
    }
    setLoading(false);
  };

  const reset = () => {
    setRecommendations(null);
    setQuizAnswers(null);
    setView('landing');
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-content">
          <div className="logo" onClick={reset} style={{cursor:'pointer'}}>
            Glow<span>.</span>
          </div>
        </div>
      </nav>

      {view === 'landing' && <Landing onStart={startQuiz} />}
      {view === 'quiz' && <Quiz initialAnswers={quizAnswers} onFinish={finishQuiz} />}
      {view === 'results' && (
        <Results 
          loading={loading} 
          data={recommendations} 
          onRetake={reset} 
        />
      )}
    </>
  );
}

export default App;
