import React, { useState } from 'react';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSummarize = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Note: Replace this URL with your actual Python backend API endpoint
      const response = await fetch('http://localhost:5000/api/summarize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        // We send the input text to the backend
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      // We expect the backend to return JSON like: { "summary": "Extracted text..." }
      setSummary(data.summary);
    } catch (err) {
      setError('Failed to generate summary. Please ensure your backend is running.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Medical Text Summarizer</h1>
        <p>Enter medical records or clinical notes to get an AI-generated summary.</p>
      </header>

      <main className="main-content">
        <div className="input-section">
          <h2>Original Record</h2>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste the medical record here..."
            className="text-area"
          />
          <button 
            onClick={handleSummarize} 
            disabled={isLoading || !inputText.trim()}
            className="summarize-btn"
          >
            {isLoading ? 'Summarizing...' : 'Summarize'}
          </button>
        </div>

        <div className="output-section">
          <h2>Extracted Summary</h2>
          <div className={`summary-box ${summary ? 'has-content' : ''}`}>
            {error && <p className="error-message">{error}</p>}
            {!error && !summary && !isLoading && (
              <p className="placeholder-text">Your summary will appear here...</p>
            )}
            {isLoading && <div className="loader"></div>}
            {summary && <p className="summary-text">{summary}</p>}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
