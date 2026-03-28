import { useState } from "react";
import Editor from "@monaco-editor/react";

function App() {
  const [code, setCode] = useState("// Write your code here...");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async () => {
    if (!code.trim()) {
      alert("Please enter some code first!");
      return;
    }

    setError(null);
    setResult(null);

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          code,
          language: "javascript"
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error("API failed");
      }

      setResult(data.data);

    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "auto",
        padding: "20px",
        fontFamily: "Arial",
        color: "#fff",
        background: "#121212",
        minHeight: "100vh"
      }}
    >
      <h1 style={{ textAlign: "center" }}>Code Review Assistant</h1>

      {/* Editor */}
      <div style={{ marginTop: "20px" }}>
        <Editor
          height="400px"
          language="javascript"
          value={code}
          onChange={(value) => setCode(value || "")}
          theme="vs-dark"
        />
      </div>

      {/* Button */}
      <div style={{ textAlign: "center", marginTop: "20px" }}>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            padding: "10px 25px",
            fontSize: "16px",
            cursor: "pointer",
            borderRadius: "6px"
          }}
        >
          {loading ? "Analyzing..." : "Analyze Code"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ color: "red", marginTop: "20px" }}>
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div
          style={{
            marginTop: "30px",
            padding: "20px",
            background: "#1e1e1e",
            borderRadius: "10px"
          }}
        >
          <h2>Summary</h2>
          <p>{result.summary}</p>

          <h2>Critical Issues 🔴</h2>
          <ul>
            {result.issues.critical.map((item, i) => (
              <li key={i} style={{ color: "red" }}>{item}</li>
            ))}
          </ul>

          <h2>Major Issues 🟠</h2>
          <ul>
            {result.issues.major.map((item, i) => (
              <li key={i} style={{ color: "orange" }}>{item}</li>
            ))}
          </ul>

          <h2>Minor Issues 🟡</h2>
          <ul>
            {result.issues.minor.map((item, i) => (
              <li key={i} style={{ color: "goldenrod" }}>{item}</li>
            ))}
          </ul>

          <h2>Score</h2>
          <p style={{ fontWeight: "bold" }}>
            {result.score.overall}/100
          </p>

          <h2>Improved Code</h2>
          <pre
            style={{
              background: "#000",
              color: "#0f0",
              padding: "15px",
              overflowX: "auto",
              borderRadius: "8px"
            }}
          >
            {result.improvedCode}
          </pre>
        </div>
      )}
    </div>
  );
}

export default App;