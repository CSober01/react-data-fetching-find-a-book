
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    if (!query.trim()) {
      setBooks([]);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError("");

        const url =
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query.trim())}` +
          "&fields=key,title&limit=20";

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch books");
        }

        const data = await response.json();

        setBooks(data.docs || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setError("Fetching Error. Please try again.");
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBooks();

    return () => {
      controller.abort();
    };
  }, [query]);


  return (
    <div className="App">
      <header className="app-header">
        <h1>Find a Book</h1>
        <p>Search for your favorite books</p>
      </header>

      <main className="app-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search for a book..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        {loading && (
          <p className="status-message">Loading...</p>
        )}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && query.trim() && books.length === 0 && (
          <p className="status-message">No books found.</p>
        )}

        <ul className="book-list">
          {books.map((book) => (
            <li key={book.key}>
              {book.title}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export default App;
