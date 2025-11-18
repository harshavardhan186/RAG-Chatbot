import React, { useState } from "react";
import axios from "axios";
import "./App.css";
import chatbotImage from "./assets/chatbot.jpg"; 

function App() {
  const [file, setFile] = useState(null);
const [question, setQuestion] = useState("");
const [answer, setAnswer] = useState("");
const [loading, setLoading] = useState(false);

const handleFileUpload = async (e) => {
  const selectedFile = e.target.files[0];
  setFile(selectedFile);

  const formData = new FormData();
  formData.append("file", selectedFile);

  try {
    await axios.post("http://localhost:5000/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    alert("PDF uploaded successfully!");
  } catch (err) {
    console.error(err);
    alert("Error uploading PDF");
  }
};

const handleAsk = async () => {
  if (!question.trim()) return alert("Please enter a question!");
  setLoading(true);
  try {
    const res = await axios.post("http://localhost:5000/api/ask", { question });
    setAnswer(res.data.answer);
  } catch (err) {
    console.error(err);
    alert("Error connecting to backend");
  } finally {
    setLoading(false);
  }
};

 

  return (
    <div className="app-container">
      <div className="chat-card">
        <h2>RAG Chatbot</h2>

        {/*Add image here */}
        <img src={chatbotImage} alt="Chatbot Illustration" className="chatbot-img" />

        <div className="upload-section">
          <label htmlFor="file-upload" className="upload-label">
            {file ? `📄 ${file.name}` : "Upload PDF"}
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".pdf"
            onChange={handleFileUpload}
          />
        </div>

        <div className="question-section">
          <input
            type="text"
            placeholder="Ask a question..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
          <button onClick={handleAsk} disabled={loading}>
            {loading ? "Thinking..." : "Go"}
          </button>
        </div>

        {answer && (
          <div className="answer-box">
            <h4>Answer</h4>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
