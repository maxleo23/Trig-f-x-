# 📐 A/L Trig Master

Mobile revision app for A/L Combined Maths - Trigonometry formulas + Exam practice.
Built for GitHub Pages. No backend, no installs ⚡

## ✨ Features

**📚 Formula Book**
- 5 groups: Pythagorean, A±B, 2A/3A, C+D, Product formulas
- Tap any formula → copies to clipboard 📋
- Collapsible cards, Dark mode toggle 🌙 (remembered between visits)
- Locked (and wiped from the page) during a quiz/exam attempt 🔒

**🃏 Flashcards**
- Every formula as a card: tap to flip, Previous/Next/Shuffle
- Also locked during an attempt

**🎯 Practice** (25 questions: 10 basic + 15 mixed application)
- **10-Q Quiz**: Random basic MCQ from all formula groups
- **Wrong Only**: Retest the exact questions you got wrong before 🔄
  (a question leaves the list once you answer it correctly; due/most-wrong
  first, spaced-repetition style. Does not count toward your PB)
- **Streak + history**: daily streak and your last 7 attempt scores
- **Exam Mode**:
    - Quick Mixed: 20Q, 10min timer ⏱️
    - A/L Mixed Application: 12Q mixed questions, 15min timer ⏱️
- Results show score + percentage, a full review (your answer,
  correct answer, hints), and your personal best by percentage

## 🚀 Use it

Open `index.html` in any browser, or serve the folder:

```sh
python3 -m http.server
# then visit http://localhost:8000
```

No build step, no dependencies. Progress (wrong questions, personal
best, dark mode) is stored locally in your browser only.
