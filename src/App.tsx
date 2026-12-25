import { BookList } from './components/BookList/BookList';
import './App.css';

export default function App() {
  return (
    <main className="app">
      <header className="app__header">
        <h1>Book list</h1>
        <p>Browse your collection and add something new to the shelf.</p>
      </header>
      <BookList />
    </main>
  );
}
