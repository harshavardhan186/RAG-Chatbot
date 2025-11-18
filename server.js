import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import pdf from "pdf-parse";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

let storedPdfText = "";

app.get("/", (req, res) => {
  res.status(200).send(
    "RAG Chatbot Backend is running successfully! API endpoints are /upload and /api/ask."
  );
});

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(fileBuffer);
    storedPdfText = pdfData.text.slice(0, 15000);

    fs.unlinkSync(req.file.path);

    res.json({ message: "PDF uploaded and processed successfully!" });
  } catch (err) {
    console.error("Error processing PDF:", err);
    res.status(500).json({ error: "Failed to process PDF." });
  }
});

app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    if (!storedPdfText) {
      return res.status(400).json({ error: "No PDF uploaded yet." });
    }

    const prompt = `
      You are a helpful assistant. Answer the following question 
      based only on the provided PDF content.

      ***IMPORTANT FORMATTING INSTRUCTION:*** Your response must be in a natural, conversational, and easy-to-read paragraph format. Do not use markdown (like bolding or lists) or special characters (like * or -) unless strictly necessary for clarity. Respond as if speaking directly to the user.

      PDF Content:
      ${storedPdfText}

      Question: ${question}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response.text();

    res.json({ answer: response });
  } catch (err) {
    console.error("Error generating answer:", err);
    res.status(500).json({ error: "Failed to generate answer." });
  }
});

app.listen(process.env.PORT || 5000, () => {
  console.log(`Server running on port ${process.env.PORT || 5000}`);
});
