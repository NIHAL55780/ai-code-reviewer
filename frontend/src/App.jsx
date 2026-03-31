import { useState } from "react";
import Editor from "@monaco-editor/react";

function App() {
  const [code, setCode] = useState("// Write your code here...");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState("javascript");

  const [repoUrl, setRepoUrl] = useState("");
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("");

  // 🔹 Copy Code
  const handleCopy = () => {
    if (!result?.improvedCode) return;
    navigator.clipboard.writeText(result.improvedCode);
    alert("Copied to clipboard!");
  };

  // 🔹 Clear
  const handleClear = () => {
    setCode("");
    setResult(null);
    setError(null);
  };

  // 🔹 Fetch Files
  const fetchFiles = async () => {
    if (!repoUrl.trim()) {
      alert("Enter a GitHub repo URL");
      return;
    }

    try {
      setLoadingFiles(true);

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/github/files`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repoUrl })
        }
      );

      const data = await res.json();
      setFiles(data);

    } catch (err) {
      console.error(err);
      alert("Failed to fetch files");
    } finally {
      setLoadingFiles(false);
    }
  };

  // 🔹 Load File
  const loadFile = async (path) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/api/github/file-content`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ repoUrl, path })
        }
      );

      const data = await res.json();
      setCode(data.content);
      setSelectedFile(path); // ✅ FIXED

    } catch (err) {
      console.error(err);
      alert("Failed to load file");
    }
  };

  // 🔹 Analyze
  const handleAnalyze = async () => {
    if (!code.trim()) {
      alert("Please enter some code first!");
      return;
    }

    setError(null);
    setResult(null);

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, language })
        }
      );

      if (!response.ok) throw new Error("API failed");

      const data = await response.json();
      setResult(data.data);

    } catch (err) {
      setError("Something went wrong");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#121212", color: "#fff" }}>
      
      {/* LEFT PANEL */}
      <div style={{
        width: "25%",
        borderRight: "1px solid #333",
        padding: "15px"
      }}>
        <h2>GitHub Explorer</h2>

        <input
          type="text"
          placeholder="Repo URL"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          style={{ width: "100%", padding: "8px" }}
        />

        <button onClick={fetchFiles} style={{ marginTop: "10px" }}>
          {loadingFiles ? "Loading..." : "Load Files"}
        </button>

        <div style={{
          marginTop: "15px",
          maxHeight: "70vh",
          overflowY: "auto"
        }}>
          {files.map((file, i) => (
            <div
              key={i}
              onClick={() => loadFile(file.path)}
              style={{
                padding: "6px",
                cursor: "pointer",
                borderRadius: "5px",
                background: selectedFile === file.path ? "#333" : "transparent"
              }}
            >
              📄 {file.name}
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ width: "75%", padding: "20px" }}>
        
        <h1>AI Code Reviewer</h1>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="java">Java</option>
        </select>

        <Editor
          height="350px"
          language={language}
          value={code}
          onChange={(val) => setCode(val || "")}
          theme="vs-dark"
        />

        <div style={{ marginTop: "15px" }}>
          <button onClick={handleAnalyze}>
            {loading ? "Analyzing..." : "Analyze Code"}
          </button>

          <button onClick={handleClear} style={{ marginLeft: "10px" }}>
            Clear
          </button>
        </div>

        {/* RESULTS */}
        {result && (
          <div style={{
            marginTop: "20px",
            background: "#1e1e1e",
            padding: "15px",
            borderRadius: "8px"
          }}>
            <h3>Summary</h3>
            <p>{result.summary}</p>

            <h3>Critical 🔴</h3>
            <ul>
              {result.issues.critical.map((item, i) => (
                <li key={i} style={{ color: "red" }}>
                  {typeof item === "string"
                    ? item
                    : `${item.description} (${item.severity})`}
                </li>
              ))}
            </ul>

            <h3>Major 🟠</h3>
            <ul>
              {result.issues.major.map((item, i) => (
                <li key={i} style={{ color: "orange" }}>
                  {typeof item === "string"
                    ? item
                    : `${item.description} (${item.severity})`}
                </li>
              ))}
            </ul>

            <h3>Minor 🟡</h3>
            <ul>
              {result.issues.minor.map((item, i) => (
                <li key={i} style={{ color: "gold" }}>
                  {typeof item === "string"
                    ? item
                    : `${item.description} (${item.severity})`}
                </li>
              ))}
            </ul>

            <h3>Score</h3>
            <p>{result.score.overall}/100</p>

            <h3>Improved Code</h3>
            <pre style={{ background: "#000", padding: "10px" }}>
              {result.improvedCode}
            </pre>

            <button onClick={handleCopy}>Copy Code</button>
          </div>
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
      </div>
    </div>
  );
}

export default App;