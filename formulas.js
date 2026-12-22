const FORMULAS = {
  pythagorean: [
    "sin²θ + cos²θ = 1",
    "1 + tan²θ = sec²θ", 
    "1 + cot²θ = cosec²θ"
  ],
  a_plus_b: [
    "sin(A+B) = sinA.cosB + cosA.sinB",
    "cos(A+B) = cosA.cosB - sinA.sinB",
    "tan(A+B) = (tanA + tanB)/(1 - tanA.tanB)",
    "sin(A-B) = sinA.cosB - cosA.sinB",
    "cos(A-B) = cosA.cosB + sinA.sinB",
    "tan(A-B) = (tanA - tanB)/(1 + tanA.tanB)"
  ],
  two_three_a: [
    "sin2A = 2sinA.cosA = 2tanA/(1+tan²A)",
    "cos2A = cos²A - sin²A = 2cos²A - 1 = 1 - 2sin²A = (1-tan²A)/(1+tan²A)",
    "tan2A = 2tanA/(1 - tan²A)",
    "sin3A = 3sinA - 4sin³A",
    "cos3A = 4cos³A - 3cosA",
    "tan3A = (3tanA - tan³A)/(1 - 3tan²A)"
  ],
  c_plus_d: [
    "sinC + sinD = 2sin[(C+D)/2]cos[(C-D)/2]",
    "sinC - sinD = 2cos[(C+D)/2]sin[(C-D)/2]",
    "cosC + cosD = 2cos[(C+D)/2]cos[(C-D)/2]",
    "cosC - cosD = -2sin[(C+D)/2]sin[(C-D)/2]"
  ],
  product: [
    "sinA.cosB = ½[sin(A+B) + sin(A-B)]",
    "cosA.sinB = ½[sin(A+B) - sin(A-B)]",
    "cosA.cosB = ½[cos(A+B) + cos(A-B)]",
    "sinA.sinB = ½[cos(A-B) - cos(A+B)]"
  ]
};

const QUESTIONS = [
  // Basic MCQ
  {q: "Which is NOT cos2A?", options: ["cos²A-sin²A", "2cos²A-1", "1-2sin²A", "cos²A+sin²A"], ans: 3, group: "two_three_a"},
  {q: "sin²θ + cos²θ = ?", options: ["0", "1", "tanθ", "secθ"], ans: 1, group: "pythagorean"},
  {q: "sin(A+B) = ?", options: ["sinA.sinB", "sinA.cosB+cosA.sinB", "sinA-cosB", "2sinA"], ans: 1, group: "a_plus_b"},
  {q: "tan(A+B) formula denominator?", options: ["1+tanA.tanB", "1-tanA.tanB", "tanA+tanB", "1"], ans: 1, group: "a_plus_b"},
  {q: "sin3A = ?", options: ["3sinA-4sin³A", "3sinA+4sin³A", "sinA³", "3cosA"], ans: 0, group: "two_three_a"},
  {q: "cos(A-B) = ?", options: ["cosA.cosB-sinA.sinB", "cosA.cosB+sinA.sinB", "sinA.cosB-cosA.sinB", "cosA-sinB"], ans: 1, group: "a_plus_b"},
  {q: "1 + tan²θ = ?", options: ["cosec²θ", "sec²θ", "cot²θ", "1"], ans: 1, group: "pythagorean"},
  {q: "cos3A = ?", options: ["4cos³A-3cosA", "3cosA-4cos³A", "cos³A", "3sinA"], ans: 0, group: "two_three_a"},
  {q: "sin2A = ?", options: ["2sinA", "sinA.cosA", "2sinA.cosA", "2cosA"], ans: 2, group: "two_three_a"},
  {q: "cosC + cosD = ?", options: ["2sin[(C+D)/2]cos[(C-D)/2]", "2cos[(C+D)/2]cos[(C-D)/2]", "-2sin[(C+D)/2]sin[(C-D)/2]", "2cosC.cosD"], ans: 1, group: "c_plus_d"},

  // Mixed Application Qs
  {q: "If sinA=3/5, A acute, find cos2A", options: ["7/25", "-7/25", "24/25", "16/25"], ans: 0, group: "mixed", hint: "Use cos2A = 1-2sin²A"},
  {q: "Simplify: sinC+sinD + sinC-sinD", options: ["2sinC", "2sinD", "sin(C+D)", "2cosC"], ans: 0, group: "mixed", hint: "Add term by term: the sinD terms cancel"},
  {q: "If tanA=1/2, find tan2A", options: ["2/3", "4/3", "1/3", "1"], ans: 1, group: "mixed", hint: "Use tan2A formula"},
  {q: "Prove: sin(A+B)sin(A-B) = ?", options: ["sin²A-sin²B", "cos²A-cos²B", "sin²A+sin²B", "cos²A+cos²B"], ans: 0, group: "mixed"},
  {q: "cos4A in terms of cosA?", options: ["8cos⁴A-8cos²A+1", "4cos²A-1", "2cos²A-1", "cos²A"], ans: 0, group: "mixed", hint: "cos2A twice"},
  {q: "If sinA+cosA=1, find sin2A", options: ["0", "1", "0.5", "-1"], ans: 0, group: "mixed", hint: "Square both sides"},
  {q: "(tan45° + tan15°) / (1-tan45°tan15°) = ?", options: ["tan60°", "tan30°", "1", "0"], ans: 0, group: "mixed"},
  {q: "sin75°cos15° = ?", options: ["½[sin90°+sin60°]", "½[sin90°-sin60°]", "sin90°", "cos60°"], ans: 0, group: "mixed", hint: "Product formula"},
  {q: "If sinA=4/5, A acute, find cosA", options: ["3/5", "4/3", "5/4", "1/5"], ans: 0, group: "mixed", hint: "sin²A+cos²A=1"},
  {q: "sin30°cos60° + cos30°sin60° = ?", options: ["0", "½", "1", "√3/2"], ans: 2, group: "mixed", hint: "sin(A+B) with A+B=90°"},
  {q: "If cosA=12/13, A acute, find sin2A", options: ["60/169", "120/169", "119/169", "5/13"], ans: 1, group: "mixed", hint: "sin2A=2sinA.cosA, sinA=5/13"},
  {q: "Simplify: (1-cos2A)/sin2A", options: ["tanA", "cotA", "sinA", "2tanA"], ans: 0, group: "mixed", hint: "1-cos2A=2sin²A, sin2A=2sinA.cosA"},
  {q: "tan75° = ?", options: ["2-√3", "2+√3", "√3", "1"], ans: 1, group: "mixed", hint: "tan(45°+30°)"},
  {q: "cos²75° - sin²75° = ?", options: ["√3/2", "-√3/2", "½", "-½"], ans: 1, group: "mixed", hint: "cos2A with A=75°, cos150°"},
  {q: "If tanA=1, tan2A is?", options: ["0", "1", "2", "undefined"], ans: 3, group: "mixed", hint: "Denominator 1-tan²A = 0"}
];