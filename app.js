// ---- Sample dataset ----
const dataset = [
  {
    title: "How to learn JavaScript",
    content: "JavaScript is a powerful language for web development. Start with basics like variables, functions, and DOM manipulation.",
  },
  {
    title: "Getting started with Python",
    content: "Python is great for beginners. Focus on syntax, data types, and libraries like pandas and numpy.",
  },
  {
    title: "Best practices for CSS",
    content: "Write modular CSS, use flexbox and grid for layouts, and keep styles maintainable with naming conventions.",
  },
  {
    title: "Introduction to AI",
    content: "AI involves machine learning, deep learning, and data science. Start with supervised and unsupervised learning concepts.",
  },
];

// ---- Cohere API integration ----
const COHERE_API_KEY = "YOUR_COHERE_API_KEY"; // <- Replace with your key

// Helper: Call Cohere embed API
async function getEmbeddings(texts) {
  const response = await fetch("https://api.cohere.ai/v1/embed", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${COHERE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      texts,
      model: "embed-english-v3.0",
    }),
  });
  const data = await response.json();
  return data.embeddings;
}

// Helper: Compute cosine similarity
function cosineSimilarity(vecA, vecB) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Main search function
async function search(query) {
  const texts = dataset.map(item => `${item.title}. ${item.content}`);
  texts.push(query); // Last text is user query
  const embeddings = await getEmbeddings(texts);

  const queryEmbedding = embeddings[embeddings.length - 1];
  const results = dataset.map((item, idx) => ({
    ...item,
    score: cosineSimilarity(embeddings[idx], queryEmbedding),
  }));

  // Sort results by similarity score
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 3); // Top 3 results
}

// UI event listeners
document.getElementById("searchBtn").addEventListener("click", async () => {
  const query = document.getElementById("searchInput").value;
  if (!query.trim()) return;
  document.getElementById("results").innerHTML = "<p>Searching...</p>";
  try {
    const results = await search(query);
    document.getElementById("results").innerHTML = results.map(r => (
      `<div class="result"><strong>${r.title}</strong><p>${r.content}</p></div>`
    )).join("");
  } catch (e) {
    document.getElementById("results").innerHTML = "<p>Error fetching results.</p>";
  }
});