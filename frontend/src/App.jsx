import React, { useState, useEffect } from 'react';
import { BookOpen, Upload, FileText, Brain, LogOut, User, Menu, X, GraduationCap, Sparkles, ChevronRight, Download, Award, Check } from 'lucide-react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [view, setView] = useState('login');
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'student'
  });

  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    subject: '',
    file: null
  });

  useEffect(() => {
    if (token) {
      fetchUser();
      fetchFiles();
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setView('files');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  };

  const fetchFiles = async () => {
    try {
      const res = await fetch(`${API_URL}/file/`);
      const data = await res.json();
      if (data.success) {
        setFiles(data.files);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  const handleSignup = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
      } else {
        alert(data.message || 'Signup failed');
      }
    } catch (error) {
      alert('Error during signup');
    }
    setLoading(false);
  };

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authForm.email, password: authForm.password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      alert('Error during login');
    }
    setLoading(false);
  };

  const handleFileUpload = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append('title', uploadForm.title);
    formData.append('description', uploadForm.description);
    formData.append('subject', uploadForm.subject);
    formData.append('file', uploadForm.file);

    try {
      const res = await fetch(`${API_URL}/file/addFile`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        alert('File uploaded successfully!');
        fetchFiles();
        setUploadForm({ title: '', description: '', subject: '', file: null });
        setView('files');
      } else {
        alert(data.message || 'Upload failed');
      }
    } catch (error) {
      alert('Error uploading file');
    }
    setLoading(false);
  };

  const fetchSummary = async (fileId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/${fileId}/summary`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSummary(data);
      }
    } catch (error) {
      alert('Error fetching summary');
    }
    setLoading(false);
  };

  const fetchQuiz = async (fileId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/ai/${fileId}/quiz`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setQuiz(data.quiz);
        setQuizAnswers({});
        setQuizResult(null);
      }
    } catch (error) {
      alert('Error fetching quiz');
    }
    setLoading(false);
  };

  const submitQuiz = () => {
    let correct = 0;
    quiz.questions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correct_answer) {
        correct++;
      }
    });
    setQuizResult({ correct, total: quiz.questions.length });
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setView('login');
  };

  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-wrapper">
          <div className="auth-header">
            <div className="auth-logo">
              <GraduationCap size={40} />
            </div>
            <h1 className="auth-title">StudyGeni</h1>
            <p className="auth-subtitle">Your AI-Powered Learning Companion</p>
          </div>

          <div className="auth-card">
            <div className="auth-tabs">
              <button
                onClick={() => setView('login')}
                className={`auth-tab ${view === 'login' ? 'active' : ''}`}
              >
                Login
              </button>
              <button
                onClick={() => setView('signup')}
                className={`auth-tab ${view === 'signup' ? 'active' : ''}`}
              >
                Sign Up
              </button>
            </div>

            <div className="auth-form">
              {view === 'signup' && (
                <input
                  type="text"
                  placeholder="Username"
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                  className="input"
                />
              )}
              <input
                type="email"
                placeholder="Email"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="input"
              />
              <input
                type="password"
                placeholder="Password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="input"
              />
              {view === 'signup' && (
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                  className="input"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                </select>
              )}
              <button
                onClick={view === 'login' ? handleLogin : handleSignup}
                disabled={loading}
                className="btn btn-primary"
              >
                {loading ? 'Processing...' : view === 'login' ? 'Login' : 'Create Account'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-logo">
            <div className="logo-icon">
              <GraduationCap size={24} />
            </div>
            <span className="logo-text">StudyGeni</span>
          </div>

          <nav className="nav-desktop">
            <button
              onClick={() => setView('files')}
              className={`nav-btn ${view === 'files' ? 'active' : ''}`}
            >
              <FileText size={16} />
              Files
            </button>
            {user?.role === 'teacher' && (
              <button
                onClick={() => setView('upload')}
                className={`nav-btn ${view === 'upload' ? 'active' : ''}`}
              >
                <Upload size={16} />
                Upload
              </button>
            )}
            <div className="user-info">
              <User size={16} />
              <span>{user?.username}</span>
              <span className="user-badge">{user?.role}</span>
            </div>
            <button onClick={logout} className="logout-btn">
              <LogOut size={20} />
            </button>
          </nav>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="mobile-menu">
            <button onClick={() => { setView('files'); setMobileMenuOpen(false); }}>
              Files
            </button>
            {user?.role === 'teacher' && (
              <button onClick={() => { setView('upload'); setMobileMenuOpen(false); }}>
                Upload
              </button>
            )}
            <button onClick={logout} className="mobile-logout">
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="main-content">
        {view === 'files' && (
          <div>
            <div className="page-header">
              <h2>Learning Resources</h2>
              <p>Explore notes, generate summaries, and take quizzes</p>
            </div>

            <div className="files-grid">
              {files.map((file) => (
                <div
                  key={file._id}
                  className="file-card"
                  onClick={() => { setSelectedFile(file); setSummary(null); setQuiz(null); setQuizResult(null); }}
                >
                  <div className="file-card-header">
                    <div className="file-icon">
                      <FileText size={24} />
                    </div>
                    <span className="file-subject">{file.subject}</span>
                  </div>
                  <h3 className="file-title">{file.title}</h3>
                  <p className="file-description">{file.description}</p>
                  <div className="file-view">
                    <ChevronRight size={16} />
                    <span>View details</span>
                  </div>
                </div>
              ))}
            </div>

            {selectedFile && (
              <div className="modal-overlay" onClick={() => setSelectedFile(null)}>
                <div className="modal" onClick={(e) => e.stopPropagation()}>
                  <div className="modal-header">
                    <div>
                      <h3>{selectedFile.title}</h3>
                      <p>{selectedFile.subject}</p>
                    </div>
                    <button onClick={() => setSelectedFile(null)} className="modal-close">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="modal-content">
                    <div className="file-description-box">
                      <p>{selectedFile.description}</p>
                    </div>

                    <div className="action-buttons">
                      <a
                        href={selectedFile.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        <Download size={16} />
                        Download File
                      </a>
                      <button
                        onClick={() => fetchSummary(selectedFile._id)}
                        disabled={loading}
                        className="btn btn-success"
                      >
                        <Brain size={16} />
                        {loading ? 'Generating...' : 'AI Summary'}
                      </button>
                      <button
                        onClick={() => fetchQuiz(selectedFile._id)}
                        disabled={loading}
                        className="btn btn-warning"
                      >
                        <Sparkles size={16} />
                        {loading ? 'Generating...' : 'Generate Quiz'}
                      </button>
                    </div>

                    {summary && (
                      <div className="summary-box">
                        <h4>
                          <Brain size={20} />
                          AI-Generated Summary
                        </h4>
                        <p>{summary.summary}</p>
                        {summary.usedDescription && (
                          <p className="summary-note">* Generated from description</p>
                        )}
                      </div>
                    )}

                    {quiz && !quizResult && (
                      <div className="quiz-box">
                        <h4>
                          <Sparkles size={20} />
                          {quiz.title}
                        </h4>
                        <div className="quiz-questions">
                          {quiz.questions.map((q, idx) => (
                            <div key={idx} className="quiz-question">
                              <p className="question-text">
                                {idx + 1}. {q.question}
                              </p>
                              {q.type === 'mcq' && q.options && (
                                <div className="quiz-options">
                                  {q.options.map((opt, i) => (
                                    <label key={i} className="quiz-option">
                                      <input
                                        type="radio"
                                        name={`q-${idx}`}
                                        value={opt}
                                        onChange={(e) =>
                                          setQuizAnswers({ ...quizAnswers, [idx]: e.target.value })
                                        }
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                              {q.type === 'true_false' && (
                                <div className="quiz-options">
                                  {['True', 'False'].map((opt) => (
                                    <label key={opt} className="quiz-option">
                                      <input
                                        type="radio"
                                        name={`q-${idx}`}
                                        value={opt}
                                        onChange={(e) =>
                                          setQuizAnswers({ ...quizAnswers, [idx]: e.target.value })
                                        }
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  ))}
                                </div>
                              )}
                              {q.type === 'short_answer' && (
                                <input
                                  type="text"
                                  onChange={(e) =>
                                    setQuizAnswers({ ...quizAnswers, [idx]: e.target.value })
                                  }
                                  className="input"
                                  placeholder="Your answer..."
                                />
                              )}
                            </div>
                          ))}
                        </div>
                        <button onClick={submitQuiz} className="btn btn-primary btn-full">
                          Submit Quiz
                        </button>
                      </div>
                    )}

                    {quizResult && (
                      <div className="result-box">
                        <div className="result-icon">
                          <Award size={40} />
                        </div>
                        <h4>Quiz Complete!</h4>
                        <p className="result-score">
                          {quizResult.correct} / {quizResult.total}
                        </p>
                        <p className="result-percent">
                          {Math.round((quizResult.correct / quizResult.total) * 100)}% Correct
                        </p>
                        <button
                          onClick={() => { setQuiz(null); setQuizResult(null); }}
                          className="btn btn-primary"
                        >
                          Close
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {view === 'upload' && user?.role === 'teacher' && (
          <div className="upload-container">
            <div className="page-header">
              <h2>Upload Learning Material</h2>
              <p>Share your knowledge with students</p>
            </div>

            <div className="upload-card">
              <div className="upload-form">
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={uploadForm.subject}
                    onChange={(e) => setUploadForm({ ...uploadForm, subject: e.target.value })}
                    className="input"
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                    rows={4}
                    className="input textarea"
                  />
                </div>

                <div className="form-group">
                  <label>File (PDF, DOCX, PPT)</label>
                  <input
                    type="file"
                    accept=".pdf,.docx,.ppt,.pptx"
                    onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
                    className="input file-input"
                  />
                  {uploadForm.file && (
                    <p className="file-selected">
                      <Check size={16} />
                      {uploadForm.file.name}
                    </p>
                  )}
                </div>

                <button
                  onClick={handleFileUpload}
                  disabled={loading || !uploadForm.title || !uploadForm.subject || !uploadForm.description || !uploadForm.file}
                  className="btn btn-primary btn-full"
                >
                  <Upload size={20} />
                  {loading ? 'Uploading...' : 'Upload File'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;