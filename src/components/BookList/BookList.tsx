import { useId, useState } from 'react';
import type { Book } from '../../types/Book';
import { bookListData } from '../../mockedData/BookListData';
import { BookItem } from '../BookItem/BookItem';
import { AddBookPopup } from '../AddBookPopup/AddBookPopup';
import './BookList.css';

const pageSize = 6;

export function BookList() {
  const [books, setBooks] = useState<Book[]>(() => [...bookListData].reverse());
  const [isAddBookPopupOpen, setIsAddBookPopupOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const headingId = useId();
  const totalPages = Math.ceil(books.length / pageSize);
  const visibleBooks = books.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function handleAddBook() {
    setIsAddBookPopupOpen(true);
  }

  function closeAddBookPopup() {
    setIsAddBookPopupOpen(false);
  }

  function saveBook(details: Omit<Book, 'uuid'>) {
    const book: Book = { ...details, uuid: crypto.randomUUID() };
    setBooks((currentBooks) => [book, ...currentBooks]);
    setCurrentPage(1);
    closeAddBookPopup();
  }

  return (
    <section className="book-list" aria-labelledby={headingId}>
      <div className="book-list__header">
        <div>
          <h2 id={headingId}>Your books</h2>
          <p className="book-list__count" role="status" aria-atomic="true">
            {books.length} {books.length === 1 ? 'book' : 'books'} · Page {currentPage} of {totalPages}
          </p>
        </div>
        <button className="book-list__add" type="button" onClick={handleAddBook}>Add Book</button>
      </div>

      <ul className="book-list__items">
        {visibleBooks.map((book) => (
          <li key={book.uuid}><BookItem {...book} /></li>
        ))}
      </ul>

      <nav className="book-pagination" aria-label="Book pages">
        <button type="button" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Previous</button>
        {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
          <button
            key={page}
            className="book-page-number"
            type="button"
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? 'page' : undefined}
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </button>
        ))}
        <button type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
      </nav>

      <AddBookPopup isOpen={isAddBookPopupOpen} onSave={saveBook} onClose={closeAddBookPopup} />
    </section>
  );
}
