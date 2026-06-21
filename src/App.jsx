import { useState, useEffect } from "react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:3001";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true); // toggle login vs register
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) fetchNotes();
  }, [token]);

  const fetchNotes = () => {
    fetch(`${API}/api/notes`, {
      headers: { Authorization: "Bearer " + token },
    })
      .then((r) => r.json())
      .then((data) => (Array.isArray(data) ? setNotes(data) : logout()));
  };

  const handleAuth = async () => {
    setError("");
    setLoading(true);
    const endpoint = isLogin ? "/api/login" : "/api/register";
    const res = await fetch(API + endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    setLoading(false);

    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } else if (data.success && !isLogin) {
      setIsLogin(true);
      setError("Registered! Now log in.");
    } else {
      setError(data.error || "Something went wrong");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setNotes([]);
  };

  const addNote = async () => {
    if (!title.trim() || !content.trim()) return;
    setLoading(true);
    const res = await fetch(`${API}/api/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify({ title, content }),
    });
    const data = await res.json();
    if (data.success) {
      setNotes((prev) => [
        { id: data.id, title, content, createdAt: new Date().toISOString() },
        ...prev,
      ]);
      setTitle("");
      setContent("");
    }
    setLoading(false);
  };

  const deleteNote = async (id) => {
    await fetch(`${API}/api/notes/${id}`, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    });
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  // ── Auth screen ──────────────────────────────────────────
  if (!token) {
    return (
      <div className="app">
        <div className="auth-box">
          <h1>{isLogin ? "Log in" : "Register"}</h1>
          <p className="auth-sub">My Notes — your personal space</p>
          {error && <p className="auth-error">{error}</p>}
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="add-btn" onClick={handleAuth} disabled={loading}>
            {loading ? "..." : isLogin ? "Log in" : "Create account"}
          </button>
          <p className="auth-toggle">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
            >
              {isLogin ? "Register" : "Log in"}
            </span>
          </p>
        </div>
      </div>
    );
  }

  // ── Notes screen ─────────────────────────────────────────
  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>My Notes</h1>
          <p>
            {notes.length} note{notes.length !== 1 ? "s" : ""} saved
          </p>
        </div>
        <button className="logout-btn" onClick={logout}>
          Log out
        </button>
      </header>

      <div className="form">
        <input
          className="input"
          type="text"
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="textarea"
          placeholder="Write your note..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button
          className="add-btn"
          onClick={addNote}
          disabled={loading || !title.trim() || !content.trim()}
        >
          {loading ? "Saving..." : "Save Note"}
        </button>
      </div>

      <div className="notes">
        {notes.length === 0 && <p className="empty">No notes yet.</p>}
        {notes.map((note) => (
          <div key={note.id} className="note-card">
            <div className="note-top">
              <h3 className="note-title">{note.title}</h3>
              <button
                className="delete-btn"
                onClick={() => deleteNote(note.id)}
              >
                Delete
              </button>
            </div>
            <p className="note-content">{note.content}</p>
            <p className="note-date">
              {new Date(note.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
