// rag_engine.js
const documents = [
    "RAG stands for Retrieval-Augmented Generation.",
    "It combines document retrieval and language generation.",
    "FAISS is used for fast similarity search of vector embeddings.",
    "LangChain provides utilities to build RAG pipelines.",
    "Vector databases like Pinecone, FAISS, or Chroma store document embeddings."
  ];
  
  // Simple mock embedding
  function embed(text) {
    const words = text.toLowerCase().split(" ");
    const vector = Array(100).fill(0);
    words.forEach((word) => {
      const i = word.charCodeAt(0) % 100;
      vector[i] += 1;
    });
    return vector;
  }
  
  function cosineSim(a, b) {
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dot / (normA * normB);
  }
  
  async function ragSearch(query) {
    const qVec = embed(query);
    const scores = documents.map((doc) => cosineSim(qVec, embed(doc)));
    const best = documents[scores.indexOf(Math.max(...scores))];
    return best;
  }
  
  async function generateAnswer(context, query) {
    return `Context: ${context}\nAnswer: Based on the retrieved document, the response to "${query}" is that ${context.toLowerCase()}`;
  }
  
  module.exports = { ragSearch, generateAnswer };
  