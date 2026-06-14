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
    "cos(A-B) = cosA.cosB + sinA.sinB"
  ],
  two_three_a: [
    "sin2A = 2sinA.cosA = 2t/(1+t²)",
    "cos2A = cos²A - sin²A = 2cos²A - 1 = 1 - 2sin²A",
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
  
  // Mixed Application Qs
  {q: "If sinA=3/5, A acute, find cos2A", options: ["7/25", "-7/25", "24/25", "16/25"], ans: 1, group: "mixed", hint: "Use cos2A = 1-2sin²A"},
  {q: "Simplify: sinC+sinD + sinC-sinD", options: ["2sinC", "2sinD", "sin(C+D)", "2cosC"], ans: 0, group: "mixed", hint: "C+D formulas"},
  {q: "If tanA=1/2, find tan2A", options: ["2/3", "4/3", "1/3", "1"], ans: 1, group: "mixed", hint: "Use tan2A formula"},
  {q: "Prove: sin(A+B)sin(A-B) = ?", options: ["sin²A-sin²B", "cos²A-cos²B", "sin²A+sin²B", "cos²A+cos²B"], ans: 0, group: "mixed"},
  {q: "cos4A in terms of cosA?", options: ["8cos⁴A-8cos²A+1", "4cos²A-1", "2cos²A-1", "cos²A"], ans: 0, group: "mixed", hint: "cos2A twice"},
  {q: "If sinA+cosA=1, find sin2A", options: ["0", "1", "0.5", "-1"], ans: 0, group: "mixed", hint: "Square both sides"},
  {q: "tan45° + tan15° / 1-tan45°tan15° = ?", options: ["tan60°", "tan30°", "1", "0"], ans: 0, group: "mixed"},
  {q: "sin75°cos15° = ?", options: ["½[sin90+sin60]", "½[sin90-sin60]", "sin90", "cos60"], ans: 0, group: "mixed", hint: "Product formula"}
];