import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  { id: 'category', title: 'What are you looking for?', type: 'single', options: ['All','Shampoo','Conditioner','Hair Mask','Hair Serum','Face Moisturizer','Face Serum','Face Wash','Sunscreen','Body Lotion','Lip Care','Eye Care','Toner'] },
  { id: 'hairType', title: 'What is your hair type?', type: 'single', options: ['straight','wavy','curly','coily','fine'] },
  { id: 'skinType', title: 'What is your skin type?', type: 'single', options: ['normal','dry','oily','combination','sensitive'] },
  { id: 'concerns', title: 'Select up to 3 concerns', type: 'multi', options: ['frizz','dandruff','hair loss','thinning','volume','damage','breakage','acne','breakout','dark spots','hyperpigmentation','anti-aging','dryness'] },
  { id: 'zone', title: 'Where should we deliver?', type: 'single', options: ['north','south','east','west','central'] }
];

export default function Quiz({ initialAnswers, onFinish }) {
  const [answers, setAnswers] = useState(initialAnswers || {});
  const [currentIdx, setCurrentIdx] = useState(initialAnswers?.category ? 1 : 0);

  const activeSteps = STEPS.filter(s => {
    if (!answers.category || answers.category === 'All') return true;
    const cat = answers.category;
    const isHair = ['Shampoo','Conditioner','Hair Mask','Hair Serum'].includes(cat);
    if (s.id === 'hairType' && !isHair) return false;
    if (s.id === 'skinType' && isHair) return false;
    return true;
  });

  const step = activeSteps[currentIdx];

  const handleSelect = (val) => {
    if (step.type === 'single') {
      const newAnswers = { ...answers, [step.id]: val };
      setAnswers(newAnswers);
      nextStep(newAnswers);
    } else {
      let current = answers[step.id] || [];
      if (current.includes(val)) {
        setAnswers({ ...answers, [step.id]: current.filter(c => c !== val) });
      } else if (current.length < 3) {
        setAnswers({ ...answers, [step.id]: [...current, val] });
      }
    }
  };

  const nextStep = (currentAnswers = answers) => {
    if (currentIdx < activeSteps.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setCurrentIdx(activeSteps.length); // Confirmatory
    }
  };

  if (currentIdx === activeSteps.length) {
    return (
      <motion.div initial={{opacity:0}} animate={{opacity:1}} className="quiz-container active">
        <h2 className="quiz-title">Let's lock this in.</h2>
        <div style={{color:'var(--text-secondary)', marginBottom:'2rem'}}>Here is what the engine is using:</div>
        
        <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center'}}>
          {answers.category && <span className="confirmatory-chip">Category: {answers.category}</span>}
          {answers.hairType && <span className="confirmatory-chip">Hair: {answers.hairType}</span>}
          {answers.skinType && <span className="confirmatory-chip">Skin: {answers.skinType}</span>}
          {answers.zone && <span className="confirmatory-chip">Zone: {answers.zone}</span>}
        </div>
        
        {answers.concerns?.length > 0 && (
          <div style={{marginTop:'1.5rem'}}>
            <div style={{color:'var(--text-secondary)', fontSize:'0.9rem', marginBottom:'0.5rem'}}>Targeting concerns:</div>
            <div style={{display:'flex', gap:'0.5rem', flexWrap:'wrap', justifyContent:'center'}}>
              {answers.concerns.map(c => <span key={c} className="confirmatory-chip tag-chip">{c}</span>)}
            </div>
          </div>
        )}

        <div style={{marginTop:'3rem', display:'flex', gap:'1rem', justifyContent:'center'}}>
          <button className="secondary-btn" onClick={() => setCurrentIdx(currentIdx - 1)}>← Edit</button>
          <button className="primary-btn" onClick={() => onFinish(answers)}>See My Matches✨</button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="quiz-container active">
      <div className="quiz-progress">{currentIdx + 1} / {activeSteps.length}</div>
      <AnimatePresence mode="wait">
        <motion.div
          key={step.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="quiz-step"
        >
          <h2 className="quiz-title">{step.title}</h2>
          <div className="options-grid">
            {step.options.map(opt => {
              const selected = step.type === 'single' ? answers[step.id] === opt : (answers[step.id] || []).includes(opt);
              return (
                <button 
                  key={opt}
                  className={`option-btn ${selected ? 'selected' : ''}`}
                  onClick={() => handleSelect(opt)}
                >
                  <div className="radio">{selected && <div className="inner"></div>}</div>
                  <span style={{textTransform:'capitalize'}}>{opt}</span>
                </button>
              );
            })}
          </div>
          {step.type === 'multi' && (
            <div className="navigation" style={{marginTop:'2rem'}}>
              <button className="primary-btn" onClick={() => nextStep()}>Continue →</button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
