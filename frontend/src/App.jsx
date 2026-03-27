import { useState } from "react";

function App() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          code: code,
          language: "javascript"
        })
      });

      const data = await response.json();
      setResult(data.data);

    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "auto",
        padding: "20px",
        fontFamily: "Arial"
      }}
    >
      <h1 style={{ textAlign: "center" }}>AI Code Reviewer</h1>

      {/* Code Input */}
      <textarea
        placeholder="Paste your code here..."
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={10}
        style={{
          width: "100%",
          padding: "10px",
          fontFamily: "monospace",
          fontSize: "14px"
        }}
      />

      <br /><br />

      {/* Button */}
      <button
        onClick={handleAnalyze}
        disabled={loading}
        style={{
          padding: "10px 20px",
          cursor: "pointer"
        }}
      >
        {loading ? "Analyzing..." : "Analyze Code"}
      </button>

      {/* Output Section */}
      {result && (
        <div style={{ marginTop: "30px" }}>
          
          <h2>Summary</h2>
          <p>{result.summary}</p>

          <h2>Critical Issues</h2>
          <ul>
            {result.issues.critical.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h2>Major Issues</h2>
          <ul>
            {result.issues.major.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h2>Minor Issues</h2>
          <ul>
            {result.issues.minor.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h2>Score</h2>
          <p>{result.score.overall}</p>

          <h2>Improved Code</h2>
          <pre
            style={{
              background: "#f4f4f4",
              padding: "10px",
              overflowX: "auto"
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