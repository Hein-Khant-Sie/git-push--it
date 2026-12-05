import type { AnswerRequest, AnswerResponse, ResultsResponse, StartQuizResponse } from "./api";

interface Question {
  id: string;
  text: string;
  likelihoods: number[][];
}

interface QuizModel {
  questions: Question[];
  majors: { id: string; name: string; link: string }[];
  prior: number[];
}

async function getQuizModel(): Promise<QuizModel> {
  const moduleUrl = "/assets/atlas-data.mjs";
  const data = await import(/* webpackIgnore: true */ moduleUrl);
  return data.loadQuizModel();
}

interface Session {
  posterior: number[];
  posteriorHistory: number[][];
  entropyHistory: number[];
  informationGains: number[];
  questionNumbers: string[];
  asked: string[];
  completed: boolean;
}

const storageKey = (id: string) => "transfer-atlas-quiz:" + id;

function save(id: string, session: Session) {
  sessionStorage.setItem(storageKey(id), JSON.stringify(session));
}

function load(id: string): Session {
  const stored = sessionStorage.getItem(storageKey(id));
  if (!stored) throw new Error("Quiz session expired. Start a new quiz to continue.");
  return JSON.parse(stored);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function entropy(probabilities: number[]) {
  return -sum(probabilities.map(value => {
    const clipped = Math.max(value, 1e-12);
    return clipped * Math.log2(clipped);
  }));
}

function weighted(prior: number[], likelihood: number[]) {
  return prior.map((probability, index) => probability * likelihood[index]);
}

function normalize(values: number[], total: number) {
  return values.map(value => total < 1e-12 ? 1 / values.length : value / total);
}

function selectQuestion(session: Session, model: QuizModel) {
  const currentEntropy = entropy(session.posterior);
  let best: { question: Question; gain: number } | undefined;
  for (const question of model.questions) {
    if (session.asked.includes(question.id)) continue;
    const expected = sum(question.likelihoods.map(likelihood => {
      const probabilities = weighted(session.posterior, likelihood);
      const mass = sum(probabilities);
      return mass < 1e-12 ? 0 : mass * entropy(normalize(probabilities, mass));
    }));
    const gain = Math.max(0, currentEntropy - expected);
    if (!best || gain > best.gain) best = { question, gain };
  }
  return best;
}

function askQuestion(session: Session, question: Question) {
  const number = crypto.randomUUID().slice(0, 6).toUpperCase();
  session.asked.push(question.id);
  session.questionNumbers.push(number);
  return { question_id: question.id, question_text: question.text, question_number: number };
}

function rank(posterior: number[], model: QuizModel) {
  return model.majors.map((major, index) => ({ ...major, probability: posterior[index] }))
    .sort((a, b) => b.probability - a.probability);
}

export const browserQuiz = {
  async startQuiz(): Promise<StartQuizResponse> {
    const model = await getQuizModel();
    const id = crypto.randomUUID();
    const session: Session = {
      posterior: model.prior,
      posteriorHistory: [model.prior],
      entropyHistory: [entropy(model.prior)],
      informationGains: [],
      questionNumbers: [],
      asked: [],
      completed: false,
    };
    const first = selectQuestion(session, model);
    if (!first) throw new Error("Quiz questions are unavailable.");
    const question = askQuestion(session, first.question);
    save(id, session);
    return { session_id: id, ...question, top_majors: rank(session.posterior, model).slice(0, 5) };
  },

  async submitAnswer(request: AnswerRequest): Promise<AnswerResponse> {
    const model = await getQuizModel();
    const session = load(request.session_id);
    const question = model.questions.find(item => item.id === request.question_id);
    if (!question || session.completed || question.id !== session.asked.at(-1)) {
      throw new Error("This question is no longer active.");
    }
    if (!Number.isInteger(request.answer) || request.answer < 1 || request.answer > 5) {
      throw new Error("Choose an answer between 1 and 5.");
    }

    if (request.answer !== 3) {
      const values = weighted(session.posterior, question.likelihoods[request.answer - 1]);
      session.posterior = normalize(values, sum(values));
    }
    const currentEntropy = entropy(session.posterior);
    session.posteriorHistory.push(session.posterior);
    session.entropyHistory.push(currentEntropy);

    const topMajors = rank(session.posterior, model).slice(0, 5);
    const answered = session.posteriorHistory.length - 1;
    const reachedLimit = answered >= 27 || (answered >= 17 && topMajors[0].probability >= 0.55);
    const next = reachedLimit ? undefined : selectQuestion(session, model);
    let nextQuestion: Pick<AnswerResponse, "question_id" | "question_text" | "question_number"> =
      { question_id: null, question_text: null, question_number: null };

    if (next) {
      nextQuestion = askQuestion(session, next.question);
      session.informationGains.push(next.gain);
    }
    session.completed = !next;
    save(request.session_id, session);
    return {
      ...nextQuestion,
      top_majors: topMajors,
      entropy: currentEntropy,
      top_probability: topMajors[0].probability,
      questions_asked: answered,
      is_complete: session.completed,
    };
  },

  async getResults(id: string): Promise<ResultsResponse> {
    const model = await getQuizModel();
    const session = load(id);
    const majors = rank(session.posterior, model);
    return {
      session_id: id,
      majors,
      major_order: model.majors.map(major => major.id),
      entropy: entropy(session.posterior),
      top_probability: majors[0].probability,
      questions_asked: session.posteriorHistory.length - 1,
      entropy_history: session.entropyHistory,
      info_gain_history: session.informationGains,
      posterior_history: session.posteriorHistory,
      question_number_history: session.questionNumbers,
    };
  },
};
