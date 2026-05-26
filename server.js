const cors = require("cors");
const crypto = require("crypto");
const express = require("express");
const fs = require("fs/promises");
const fsSync = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const BASE_DIR = process.pkg ? path.dirname(process.execPath) : __dirname;
const QUESTIONS_FILE = path.join(BASE_DIR, "questions.json");
const FRONTEND_DIST = path.join(__dirname, "frontend", "dist");
const HAS_FRONTEND_DIST = fsSync.existsSync(FRONTEND_DIST);

app.use(cors());
app.use(express.json({ limit: "20mb" }));
if (HAS_FRONTEND_DIST) {
  app.use(express.static(FRONTEND_DIST));
}

async function ensureQuestionsFile() {
  try {
    await fs.access(QUESTIONS_FILE);
  } catch {
    await fs.writeFile(QUESTIONS_FILE, "[]\n", "utf8");
  }
}

async function readQuestions() {
  await ensureQuestionsFile();
  const raw = await fs.readFile(QUESTIONS_FILE, "utf8");

  if (!raw.trim()) {
    return [];
  }

  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error("questions.json must contain an array.");
  }

  return data;
}

async function writeQuestions(questions) {
  const tempFile = `${QUESTIONS_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(questions, null, 2)}\n`, "utf8");
  await fs.rename(tempFile, QUESTIONS_FILE);
}

function normalizeQuestionPayload(body) {
  const allowedTypes = ["multiple-choice", "true-false", "short-answer", "essay"];
  const type = allowedTypes.includes(body.type) ? body.type : "multiple-choice";
  const images = Array.isArray(body.images)
    ? body.images
        .filter((image) => image && image.src)
        .map((image) => ({
          src: String(image.src || "").trim(),
          alt: String(image.alt || "").trim(),
          name: String(image.name || "").trim()
        }))
    : [];

  if (!images.length && body.image) {
    images.push({
      src: String(body.image || "").trim(),
      alt: String(body.imageAlt || "").trim(),
      name: String(body.imageName || "").trim()
    });
  }

  return {
    id: body.id || crypto.randomUUID(),
    grade: String(body.grade || "").trim(),
    chapter: String(body.chapter || "").trim(),
    type,
    question: String(body.question || "").trim(),
    options: Array.isArray(body.options) ? body.options : [],
    statements: Array.isArray(body.statements) ? body.statements : [],
    correctAnswer: body.correctAnswer ?? "",
    correctKeywords: Array.isArray(body.correctKeywords) ? body.correctKeywords : [],
    solution: String(body.solution || "").trim(),
    images,
    image: images[0]?.src || "",
    imageName: images[0]?.name || "",
    imageAlt: images[0]?.alt || "",
    createdAt: new Date().toISOString()
  };
}

function validateQuestion(question) {
  const missing = [];

  if (!question.grade) missing.push("grade");
  if (!question.chapter) missing.push("chapter");
  if (!question.question) missing.push("question");
  if (!question.solution) missing.push("solution");

  if (question.type === "multiple-choice") {
    if (question.options.length < 2) missing.push("options");
    if (!question.correctAnswer) missing.push("correctAnswer");
  }

  if (question.type === "true-false") {
    if (!question.statements.length) missing.push("statements");
  }

  if (question.type === "short-answer" && !question.correctAnswer) {
    missing.push("correctAnswer");
  }

  if (question.type === "essay" && !question.correctAnswer && !question.correctKeywords.length) {
    missing.push("correctAnswer");
  }

  return missing;
}

app.get("/api/questions", async (req, res) => {
  try {
    const questions = await readQuestions();
    res.json(questions);
  } catch (error) {
    console.error("Failed to read questions:", error);
    res.status(500).json({ message: "Cannot read questions.json." });
  }
});

app.post("/api/questions", async (req, res) => {
  try {
    const questions = await readQuestions();
    const question = normalizeQuestionPayload(req.body);
    const missing = validateQuestion(question);

    if (missing.length) {
      return res.status(400).json({
        message: "Missing or invalid question fields.",
        missing
      });
    }

    questions.unshift(question);
    await writeQuestions(questions);

    res.status(201).json(question);
  } catch (error) {
    console.error("Failed to save question:", error);
    res.status(500).json({ message: "Cannot save question to questions.json." });
  }
});

app.put("/api/questions/:id", async (req, res) => {
  try {
    const questions = await readQuestions();
    const index = questions.findIndex((question) => question.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ message: "Question not found." });
    }

    const question = {
      ...normalizeQuestionPayload({ ...req.body, id: req.params.id }),
      createdAt: questions[index].createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const missing = validateQuestion(question);

    if (missing.length) {
      return res.status(400).json({
        message: "Missing or invalid question fields.",
        missing
      });
    }

    questions[index] = question;
    await writeQuestions(questions);

    res.json(question);
  } catch (error) {
    console.error("Failed to update question:", error);
    res.status(500).json({ message: "Cannot update question in questions.json." });
  }
});

app.delete("/api/questions/:id", async (req, res) => {
  try {
    const questions = await readQuestions();
    const nextQuestions = questions.filter((question) => question.id !== req.params.id);

    if (nextQuestions.length === questions.length) {
      return res.status(404).json({ message: "Question not found." });
    }

    await writeQuestions(nextQuestions);
    res.status(204).send();
  } catch (error) {
    console.error("Failed to delete question:", error);
    res.status(500).json({ message: "Cannot delete question from questions.json." });
  }
});

if (HAS_FRONTEND_DIST) {
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(path.join(FRONTEND_DIST, "index.html"));
  });
}

const server = app.listen(PORT, () => {
  console.log(`Math question bank API is running at http://localhost:${PORT}`);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.log(`Port ${PORT} is already in use. Backend may already be running.`);
    process.exit(0);
  }

  throw error;
});
