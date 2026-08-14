// quiz.js — Adaptive quiz engine with 6 steps + confirmatory question
// State stored in sessionStorage for refresh persistence

window.Quiz = (function () {
  const STEPS = [
    {
      id: "category",
      question: "What are you looking for today?",
      subtitle: "We'll narrow down the best products for you",
      type: "choice-grid",
      save_as: "category",
      options: [
        { value:"Shampoo",          icon:"🧴", label:"Shampoo" },
        { value:"Conditioner",      icon:"💧", label:"Conditioner" },
        { value:"Hair Mask",        icon:"🌿", label:"Hair Mask" },
        { value:"Hair Serum",       icon:"✨", label:"Hair Serum" },
        { value:"Face Moisturizer", icon:"🌸", label:"Face Moisturizer" },
        { value:"Face Serum",       icon:"💎", label:"Face Serum" },
        { value:"Face Wash",        icon:"🫧", label:"Face Wash" },
        { value:"Sunscreen",        icon:"☀️", label:"Sunscreen" },
        { value:"Body Lotion",      icon:"🤍", label:"Body Lotion" },
        { value:"Toner",            icon:"🌊", label:"Toner" },
        { value:"Eye Care",         icon:"👁️", label:"Eye Care" },
        { value:"All",              icon:"🛍️", label:"Show All" }
      ]
    },
    {
      id: "hair_type",
      question: "What's your hair type?",
      subtitle: "Based on reviews, this helps us filter out products that don't work for your hair",
      type: "choice-row",
      save_as: "hair_type",
      show_if: (ans) => ["Shampoo","Conditioner","Hair Mask","Hair Serum","All"].includes(ans.category),
      options: [
        { value:"straight", icon:"📏", label:"Straight" },
        { value:"wavy",     icon:"〰️", label:"Wavy" },
        { value:"curly",    icon:"🌀", label:"Curly" },
        { value:"coily",    icon:"🍥", label:"Coily / 4c" },
        { value:"fine",     icon:"🪶", label:"Fine / Thin" },
        { value:"none",     icon:"⏭️", label:"Skip" }
      ]
    },
    {
      id: "skin_type",
      question: "What's your skin type?",
      subtitle: "Reviews flag products that backfire for certain skin types — we filter those out",
      type: "choice-row",
      save_as: "skin_type",
      show_if: (ans) => ["Face Moisturizer","Face Serum","Face Wash","Sunscreen","Body Lotion","Toner","Eye Care","All"].includes(ans.category),
      options: [
        { value:"oily",        icon:"💦", label:"Oily" },
        { value:"dry",         icon:"🏜️", label:"Dry" },
        { value:"combination", icon:"☯️", label:"Combination" },
        { value:"sensitive",   icon:"🌷", label:"Sensitive" },
        { value:"normal",      icon:"✅", label:"Normal" },
        { value:"none",        icon:"⏭️", label:"Skip" }
      ]
    },
    {
      id: "concerns",
      question: "What's your main concern?",
      subtitle: "Pick up to 3 — we'll match products that address your issues",
      type: "multi-choice",
      save_as: "concerns",
      max_select: 3,
      options: [
        { value:"frizz",           icon:"🌪️", label:"Frizz" },
        { value:"dandruff",        icon:"❄️", label:"Dandruff" },
        { value:"hair loss",       icon:"🔻", label:"Hair Loss" },
        { value:"dryness",         icon:"🏜️", label:"Dryness" },
        { value:"acne",            icon:"🔴", label:"Acne" },
        { value:"dark spots",      icon:"🌑", label:"Dark Spots" },
        { value:"anti-aging",      icon:"⏳", label:"Anti-Aging" },
        { value:"brightening",     icon:"⭐", label:"Brightening" },
        { value:"pores",           icon:"🔬", label:"Pores" },
        { value:"sun protection",  icon:"☀️", label:"Sun Protection" },
        { value:"dark circles",    icon:"🌙", label:"Dark Circles" },
        { value:"hydration",       icon:"💧", label:"Hydration" }
      ]
    },
    {
      id: "city",
      question: "Which city are you in?",
      subtitle: "We check warehouse proximity to find products available near you faster",
      type: "text-input",
      save_as: "city",
      placeholder: "e.g. Mumbai, Delhi, Bangalore..."
    },
    {
      id: "budget",
      question: "What's your budget per product?",
      subtitle: "We'll prioritize options within your range",
      type: "choice-row",
      save_as: "budget",
      options: [
        { value:"under15", icon:"💚", label:"Under ₹1,500" },
        { value:"15to35",  icon:"💛", label:"₹1,500 – ₹3,000" },
        { value:"over35",  icon:"🔮", label:"₹3,000+" }
      ]
    }
  ];

  let state = {};
  let currentStepIndex = 0;
  let activeSteps = [];

  function loadState() {
    try {
      const saved = sessionStorage.getItem('quiz_state');
      if (saved) state = JSON.parse(saved);
    } catch (e) { state = {}; }
  }

  function saveState() {
    sessionStorage.setItem('quiz_state', JSON.stringify(state));
  }

  function reset() {
    state = {};
    currentStepIndex = 0;
    activeSteps = [];
    sessionStorage.removeItem('quiz_state');
  }

  function computeActiveSteps() {
    activeSteps = STEPS.filter(step => {
      if (!step.show_if) return true;
      return step.show_if(state);
    });
  }

  function getCurrentStep() {
    computeActiveSteps();
    return activeSteps[currentStepIndex] || null;
  }

  function getTotalSteps() {
    computeActiveSteps();
    return activeSteps.length;
  }

  function answerStep(value) {
    const step = getCurrentStep();
    if (!step) return;
    state[step.save_as] = value;
    saveState();
  }

  function next() {
    computeActiveSteps();
    if (currentStepIndex < activeSteps.length - 1) {
      currentStepIndex++;
      computeActiveSteps(); // recompute after move
      return true;
    }
    return false; // done
  }

  function prev() {
    if (currentStepIndex > 0) {
      currentStepIndex--;
      return true;
    }
    return false;
  }

  function isComplete() {
    computeActiveSteps();
    return currentStepIndex >= activeSteps.length;
  }

  function getAnswers() { return { ...state }; }

  function getProgress() {
    computeActiveSteps();
    return { current: currentStepIndex + 1, total: activeSteps.length };
  }

  return { STEPS, loadState, reset, getCurrentStep, getTotalSteps, answerStep, next, prev, isComplete, getAnswers, getProgress };
})();
