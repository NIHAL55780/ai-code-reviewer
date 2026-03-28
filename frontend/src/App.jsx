import { useState } from "react";
import Editor from "@monaco-editor/react";

function App() {
  const [code, setCode] = useState("// Write your code here...");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [language , setLanguage] = useState("javascript");
  
  const handleCopy = () => {
    if (!result?.improvedCode) return;

    navigator.clipboard.writeText(result.improvedCode);
    alert("Copied to clipboard!");
  };

  const handleClear = () => {
    setCode("");
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      alert("Please enter some code first!");
      return;
    }

    setError(null);
    setResult(null);

    try {
      setLoading(true);
      console.log("API URL:", import.meta.env.VITE_API_URL);
      setResult(null);
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          code,
          language: language
        })
      });
      if (!response.ok) {
      throw new Error("API request failed");
      }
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
        <div style = {{marginTop:"20px"}}>
        <label> Select Language: </label>
        <select value ={language}
        onChange={(e) => setLanguage(e.target.value)}
        style = {{padding:"5px",marginLeft:"10px",borderRadius:"4px"}}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
          <option value="csharp">C#</option>
        </select>
        </div>
        <Editor
          height="400px"
          language={language}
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
        <button
          onClick={handleClear}
          style={{
            padding: "10px 20px",
            marginLeft: "10px",
            cursor: "pointer"
          }}
        >
          Clear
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
            <li key={i} style={{ color: "red" }}>
            {typeof item === "string"
            ? item
            : `${item.description} (${item.severity})`}
            </li>
          ))}
          </ul>

          <h2>Major Issues 🟠</h2>
          <ul>
            {result.issues.critical.map((item, i) => (
              <li key={i} style={{ color: "orange" }}>
              {typeof item === "string"
              ? item
              : `${item.description} (${item.severity})`}
              </li>
              ))}
          </ul>

          <h2>Minor Issues 🟡</h2>
          <ul>
            {result.issues.critical.map((item, i) => (
            <li key={i} style={{ color: "yellow" }}>
            {typeof item === "string"
            ? item
            : `${item.description} (${item.severity})`}
            </li>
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
          <button
              onClick={handleCopy}
              style={{
                marginTop: "10px",
                padding: "8px 15px",
                cursor: "pointer"
              }}
            >
              Copy Code
            </button>
        </div>
      )}
    </div>
  );
}

export default App;