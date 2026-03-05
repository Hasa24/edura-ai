// app/lib/knowledge-base.ts
// In-memory RAG knowledge base for Ed-Tech domain

export interface KnowledgeChunk {
  id: string;
  topic: string;
  content: string;
  keywords: string[];
}

export const knowledgeBase: KnowledgeChunk[] = [
  {
    id: "math-calculus-1",
    topic: "Calculus - Derivatives",
    keywords: ["derivative", "differentiation", "calculus", "slope", "rate of change", "dy/dx"],
    content: `A derivative measures how a function changes as its input changes. 
    The derivative of f(x) at point x represents the instantaneous rate of change, or the slope of the tangent line.
    Key rules: Power Rule: d/dx[x^n] = n·x^(n-1). Product Rule: d/dx[f·g] = f'g + fg'. 
    Chain Rule: d/dx[f(g(x))] = f'(g(x))·g'(x). Common derivatives: d/dx[sin x] = cos x, d/dx[e^x] = e^x, d/dx[ln x] = 1/x.`
  },
  {
    id: "math-calculus-2",
    topic: "Calculus - Integrals",
    keywords: ["integral", "integration", "antiderivative", "area", "calculus", "∫"],
    content: `Integration is the reverse of differentiation and computes the area under a curve.
    The Fundamental Theorem of Calculus connects derivatives and integrals.
    Key rules: Power Rule: ∫x^n dx = x^(n+1)/(n+1) + C. Substitution method replaces complex expressions.
    Common integrals: ∫sin x dx = -cos x + C, ∫e^x dx = e^x + C, ∫(1/x) dx = ln|x| + C.`
  },
  {
    id: "physics-newton",
    topic: "Physics - Newton's Laws of Motion",
    keywords: ["newton", "force", "mass", "acceleration", "physics", "motion", "inertia", "momentum"],
    content: `Newton's Three Laws of Motion are foundational to classical mechanics.
    First Law (Inertia): An object at rest stays at rest, an object in motion stays in motion, unless acted on by a net external force.
    Second Law: F = ma. Force equals mass times acceleration. This is the most used equation in mechanics.
    Third Law: For every action, there is an equal and opposite reaction.
    Applications: projectile motion, circular motion, friction problems, pulley systems.`
  },
  {
    id: "chemistry-periodic",
    topic: "Chemistry - Periodic Table",
    keywords: ["periodic table", "element", "atom", "proton", "electron", "chemistry", "valence", "orbital"],
    content: `The Periodic Table organizes elements by atomic number and electron configuration.
    Groups (columns) share similar chemical properties. Periods (rows) represent electron shells.
    Key groups: Alkali metals (Group 1), Halogens (Group 17), Noble gases (Group 18).
    Trends: Atomic radius decreases across a period, increases down a group. Electronegativity increases across periods.
    Valence electrons determine reactivity. Elements in the same group have the same number of valence electrons.`
  },
  {
    id: "programming-python",
    topic: "Programming - Python Basics",
    keywords: ["python", "programming", "code", "variable", "loop", "function", "list", "dictionary"],
    content: `Python is a high-level, interpreted programming language known for its readability.
    Variables: Python is dynamically typed. x = 5, name = "Alice", pi = 3.14.
    Data structures: Lists [1,2,3], Tuples (1,2,3), Dictionaries {"key": "value"}, Sets {1,2,3}.
    Control flow: if/elif/else, for loops, while loops. Functions defined with 'def'.
    Key concepts: list comprehensions, lambda functions, decorators, generators, OOP with classes.`
  },
  {
    id: "programming-algorithms",
    topic: "Computer Science - Algorithms & Big-O",
    keywords: ["algorithm", "big-o", "complexity", "sorting", "binary search", "recursion", "data structure"],
    content: `Algorithm complexity is measured using Big-O notation, describing worst-case performance.
    Common complexities: O(1) constant, O(log n) logarithmic, O(n) linear, O(n log n) linearithmic, O(n²) quadratic.
    Sorting algorithms: Bubble Sort O(n²), Merge Sort O(n log n), Quick Sort O(n log n) avg.
    Search algorithms: Linear Search O(n), Binary Search O(log n) on sorted arrays.
    Key data structures: Arrays, Linked Lists, Stacks, Queues, Hash Tables, Trees, Graphs.`
  },
  {
    id: "biology-cell",
    topic: "Biology - Cell Structure",
    keywords: ["cell", "biology", "mitochondria", "nucleus", "membrane", "DNA", "organelle", "eukaryote"],
    content: `The cell is the basic unit of life. Eukaryotic cells have a membrane-bound nucleus; prokaryotes do not.
    Key organelles: Nucleus (contains DNA), Mitochondria (energy production via ATP), Ribosomes (protein synthesis),
    Endoplasmic Reticulum (rough ER has ribosomes, smooth ER processes lipids), Golgi Apparatus (packages proteins),
    Cell membrane (phospholipid bilayer, selectively permeable). Plant cells also have chloroplasts and cell walls.`
  },
  {
    id: "history-world",
    topic: "History - World Wars",
    keywords: ["world war", "ww1", "ww2", "history", "war", "1914", "1939", "nazi", "allied"],
    content: `World War I (1914-1918): Triggered by assassination of Archduke Franz Ferdinand. Allied Powers vs Central Powers.
    Key events: Trench warfare, Battle of the Somme, US entry in 1917. Ended with Treaty of Versailles.
    World War II (1939-1945): Nazi Germany's invasion of Poland sparked the war. Axis vs Allies.
    Key events: Holocaust, Battle of Britain, Pearl Harbor (1941), D-Day (1944), atomic bombs on Japan (1945).
    The UN was founded in 1945 to prevent future global conflicts.`
  },
  {
    id: "math-statistics",
    topic: "Mathematics - Statistics & Probability",
    keywords: ["statistics", "probability", "mean", "median", "mode", "standard deviation", "distribution", "normal"],
    content: `Statistics summarizes and interprets data. Key measures of central tendency: Mean (average), Median (middle value), Mode (most frequent).
    Measures of spread: Range, Variance, Standard Deviation (σ = √variance).
    Probability: P(event) = favorable outcomes / total outcomes. Rules: P(A∪B) = P(A)+P(B)-P(A∩B).
    Normal distribution: Bell curve, 68-95-99.7 rule. Bayes' Theorem: P(A|B) = P(B|A)·P(A)/P(B).
    Hypothesis testing: null hypothesis, p-value, significance level (α = 0.05).`
  },
  {
    id: "language-grammar",
    topic: "English - Grammar & Writing",
    keywords: ["grammar", "english", "writing", "sentence", "paragraph", "essay", "noun", "verb", "adjective"],
    content: `Strong writing begins with mastery of grammar and structure.
    Parts of speech: Noun (person/place/thing), Verb (action/state), Adjective (modifies nouns), Adverb (modifies verbs).
    Sentence types: Simple, Compound (joined by conjunction), Complex (independent + dependent clause).
    Essay structure: Introduction (hook + thesis), Body paragraphs (topic sentence + evidence + analysis), Conclusion.
    Common errors to avoid: Run-on sentences, comma splices, dangling modifiers, subject-verb disagreement.`
  }
];

// Simple TF-IDF inspired retrieval
export function retrieveRelevantChunks(query: string, topK: number = 3): KnowledgeChunk[] {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 2);

  const scored = knowledgeBase.map(chunk => {
    let score = 0;
    const chunkText = (chunk.content + ' ' + chunk.topic + ' ' + chunk.keywords.join(' ')).toLowerCase();

    // Keyword exact match (high weight)
    for (const kw of chunk.keywords) {
      if (queryLower.includes(kw)) score += 10;
    }

    // Word overlap
    for (const word of queryWords) {
      if (chunkText.includes(word)) score += 2;
    }

    // Topic match
    if (queryLower.includes(chunk.topic.toLowerCase())) score += 15;

    return { chunk, score };
  });

  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.chunk);
}

export function formatRAGContext(chunks: KnowledgeChunk[]): string {
  if (chunks.length === 0) return '';
  return `RETRIEVED EDUCATIONAL CONTEXT (use this to inform your response):\n\n` +
    chunks.map(c => `[${c.topic}]\n${c.content}`).join('\n\n---\n\n');
}
