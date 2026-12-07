
const { GoogleGenerativeAI } = require('@google/generative-ai');
let Groq;
try { Groq = require('groq-sdk'); } 
catch (error){
  console.error('Error importing groq-sdk:', error.message);
}

const DIFFICULTY_CONFIG = {
  beginner: {
    guide: 'Simple, clear language. No jargon. Test one foundational fact per question. All four options must be short and plausible to a newcomer.',
  },
  moderate: {
    guide: 'Intermediate concepts. Include scenario-based questions. All four options must be technically plausible — no obviously wrong distractors.',
  },
  advanced: {
    guide: 'Expert-level. Cover edge cases, deep theory, and nuanced distinctions. All four options must be believable to an experienced practitioner.',
  },
};

async function withRetry(fn, attempts = 3, baseDelayMs = 800) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try { return await fn(); }
    catch (e) {
      lastError = e;
      if (i < attempts - 1) {
        const delay = baseDelayMs * 2 ** i;
        console.warn(`  ↻ Retry ${i + 1}/${attempts - 1} after ${delay}ms — ${e.message}`);
        await new Promise(r => setTimeout(r, delay));
      }
    }
  }
  throw lastError;
}

function parseQuestionArray(rawText, count) {
  let text = rawText.trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  const arrayMatch = text.match(/\[[\s\S]*\]/);
  if (!arrayMatch) throw new Error('No JSON array found in response');

  const parsed = JSON.parse(arrayMatch[0]);
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('Empty array');

  const valid = parsed.filter(q =>
    typeof q.question      === 'string' &&
    Array.isArray(q.options) &&
    q.options.length       === 4 &&
    typeof q.correctAnswer === 'number' &&
    q.correctAnswer        >= 0 &&
    q.correctAnswer        <= 3
  );

  if (valid.length < count)
    throw new Error(`Only ${valid.length}/${count} questions passed schema validation (need 4 options each)`);

  return valid.slice(0, count);
}

function buildPrompt(subject, difficulty, count) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  return `You are an expert quiz creator. Generate exactly ${count} unique multiple-choice questions about "${subject}" at ${difficulty} difficulty.

${cfg.guide}

IMPORTANT: Return ONLY a valid JSON array. No markdown, no code fences, no extra text before or after.

[
  {
    "question": "Question text ending with ?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 0,
    "topic": "specific sub-topic within ${subject}"
  }
]

Rules:
- Exactly ${count} unique questions
- Exactly 4 options per question
- correctAnswer is the 0-based index of the correct option
- topic must be a specific sub-topic (not just "${subject}")
- Wrong options must be plausible distractors, not obviously incorrect`;
}

async function generateWithGroq(subject, difficulty, count) {
  if (!Groq) throw new Error('groq-sdk not installed');
  const groq  = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

  return withRetry(async () => {
    const completion = await groq.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: 'You are an expert quiz creator. Return only valid JSON, no markdown.' },
        { role: 'user',   content: buildPrompt(subject, difficulty, count) },
      ],
      temperature: 0.7,
      max_tokens:  4096,
    });
    return parseQuestionArray(completion.choices[0]?.message?.content ?? '', count);
  });
}

async function generateWithGemini(subject, difficulty, count) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  return withRetry(async () => {
    const result = await model.generateContent(buildPrompt(subject, difficulty, count));
    return parseQuestionArray(result.response.text(), count);
  });
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const MOCK_TEMPLATES = [
  { q: 'Which of the following best describes a core principle of SUBJECT?',      correct: 'Abstraction and encapsulation of complexity',              wrong: ['Random data generation', 'Infinite loop processing', 'Unstructured memory allocation'],    topic: 'Fundamentals' },
  { q: 'What is the primary benefit of applying SUBJECT in modern projects?',     correct: 'Improved maintainability and scalability',                  wrong: ['Slower execution speed', 'Increased memory usage', 'Reduced readability'],                  topic: 'Best Practices' },
  { q: 'In SUBJECT, what does "iteration" most commonly refer to?',               correct: 'Repeating a process to refine results incrementally',       wrong: ['Deleting all stored data', 'Creating a single-use function', 'Ignoring error conditions'], topic: 'Core Concepts' },
  { q: 'Which statement best describes a "module" in SUBJECT?',                   correct: 'A self-contained unit with a defined public interface',     wrong: ['A global variable shared everywhere', 'A type of infinite loop', 'An unhandled exception'],  topic: 'Modularity' },
  { q: 'What is the role of "testing" in SUBJECT development?',                   correct: 'Verifying implementations meet expected behaviour',          wrong: ['Slowing down the pipeline', 'Removing all documentation', 'Increasing complexity'],          topic: 'Testing' },
  { q: 'Which concept in SUBJECT most directly prevents code duplication?',       correct: 'Reusable components and functions',                         wrong: ['Copy-pasting into every module', 'Hard-coding all values', 'Disabling version control'],      topic: 'DRY Principle' },
  { q: 'What does "debugging" mean in the context of SUBJECT?',                   correct: 'Identifying and fixing errors in code',                     wrong: ['Writing features without testing', 'Deleting unused files', 'Compressing images'],            topic: 'Debugging' },
  { q: 'How does SUBJECT handle the concept of "scalability"?',                   correct: 'Designing systems that handle increasing workloads gracefully', wrong: ['Reducing all functionality', 'Using a single thread always', 'Ignoring edge cases'],     topic: 'Scalability' },
  { q: 'Which of the following is an example of "abstraction" in SUBJECT?',      correct: 'Hiding implementation details behind a clean interface',    wrong: ['Exposing all internal variables globally', 'Writing all logic in one file', 'Avoiding functions'], topic: 'Abstraction' },
  { q: 'What is "version control" used for in SUBJECT projects?',                 correct: 'Tracking changes and enabling team collaboration',           wrong: ['Making code run faster', 'Replacing documentation', 'Preventing any code changes'],          topic: 'Version Control' },
  { q: 'In SUBJECT, what does "refactoring" involve?',                            correct: 'Restructuring code without changing its external behaviour', wrong: ['Adding bugs intentionally', 'Removing all comments', 'Rewriting from scratch'],             topic: 'Refactoring' },
  { q: 'What is "dependency management" in SUBJECT?',                             correct: 'Controlling which external libraries the project relies on', wrong: ['Eliminating all third-party code', 'Writing duplicate libraries', 'Hard-coding library paths'], topic: 'Dependencies' },
  { q: 'What does "concurrency" mean in SUBJECT systems?',                        correct: 'Multiple tasks executing in overlapping time periods',       wrong: ['Running only one task at a time', 'Deleting processes randomly', 'Blocking all I/O'],       topic: 'Concurrency' },
  { q: 'Which advanced pattern in SUBJECT best manages complex state?',           correct: 'A state machine with well-defined transitions and guards',   wrong: ['A global mutable object', 'A single boolean flag', 'Ignoring state entirely'],              topic: 'Advanced Patterns' },
  { q: 'What trade-off does the CAP theorem highlight in SUBJECT architectures?', correct: 'At most two of: Consistency, Availability, Partition tolerance', wrong: ['All three can always be achieved', 'CAP only applies to SQL databases', 'Partition tolerance is always sacrificed'], topic: 'CAP Theorem' },
];

function mockGenerate(subject, difficulty, count) {
  let pool = shuffle([...MOCK_TEMPLATES]);
  while (pool.length < count) pool = [...pool, ...shuffle(MOCK_TEMPLATES)];

  return pool.slice(0, count).map(item => {
    const distractors = shuffle(item.wrong);
    const allOptions  = shuffle([item.correct, ...distractors]);
    return {
      question:      item.q.replace(/SUBJECT/g, subject),
      options:       allOptions,
      correctAnswer: allOptions.indexOf(item.correct),
      topic:         item.topic,
    };
  });
}

async function generateQuestions(subject, difficulty, count) {
  if (!DIFFICULTY_CONFIG[difficulty])
    throw new Error(`Invalid difficulty "${difficulty}". Must be: beginner | moderate | advanced`);

  const groqKey   = process.env.GROQ_API_KEY;
  const hasGroq   = Groq && groqKey && groqKey.trim() !== '' && groqKey !== 'your_groq_api_key_here';

  const geminiKey = process.env.GEMINI_API_KEY;
  const hasGemini = geminiKey && geminiKey.trim() !== '' && geminiKey !== 'your_gemini_api_key_here';

  if (hasGroq) {
    try {
      const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
      console.log(`🦙 Groq [${model}]: ${count}× ${difficulty} on "${subject}"…`);
      const questions = await generateWithGroq(subject, difficulty, count);
      console.log(`✅ Groq OK — ${questions.length} questions.`);
      return questions;
    } catch (e) {
      console.warn('⚠️  Groq failed:', e.message);
    }
  } else {
    console.log('ℹ️  No GROQ_API_KEY — skipping Groq.');
  }

  if (hasGemini) {
    try {
      console.log(`🤖 Gemini [gemini-2.0-flash]: ${count}× ${difficulty} on "${subject}"…`);
      const questions = await generateWithGemini(subject, difficulty, count);
      console.log(`✅ Gemini OK — ${questions.length} questions.`);
      return questions;
    } catch (e) {
      console.warn('⚠️  Gemini failed:', e.message);
    }
  } else {
    console.log('ℹ️  No GEMINI_API_KEY — skipping Gemini.');
  }

  console.log(`🎲 Static mock for "${subject}" [${difficulty}]`);
  return mockGenerate(subject, difficulty, count);
}

function evaluateQuiz(questions, answers) {
  let score = 0;
  const byTopic  = {};
  const breakdown = [];

  questions.forEach((q, i) => {
    const correct = answers[i] === q.correctAnswer;
    if (correct) score++;

    const topic = q.topic || 'General';
    if (!byTopic[topic]) byTopic[topic] = { correct: 0, total: 0 };
    byTopic[topic].total++;
    if (correct) byTopic[topic].correct++;
    breakdown.push({ topic, correct, userAnswer: answers[i], correctAnswer: q.correctAnswer });
  });

  const total      = questions.length;
  const percentage = Math.round((score / total) * 100);
  const weakAreas  = [];
  const suggestions = [];

  Object.entries(byTopic).forEach(([topic, perf]) => {
    if ((perf.correct / perf.total) * 100 < 60) {
      weakAreas.push(topic);
      suggestions.push(`Review "${topic}" — ${perf.correct}/${perf.total} correct.`);
    }
  });

  if      (percentage === 100) suggestions.push('Perfect score! 🎉 Try a harder difficulty or a new subject.');
  else if (percentage >= 80)   suggestions.push('Great job! Focus on weak areas to reach mastery.');
  else if (percentage >= 60)   suggestions.push('Good effort — revisit flagged topics and try again.');
  else                          suggestions.push('Keep practising! Consider starting at Beginner difficulty.');

  return { score, total, percentage, weakAreas, suggestions, breakdown };
}

module.exports = { generateQuestions, evaluateQuiz };
