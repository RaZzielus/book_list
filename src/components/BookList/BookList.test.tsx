import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bookListData } from '../../mockedData/BookListData';
import { BookList } from './BookList';

describe('BookList', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the book list heading', () => {
    render(<BookList />);

    expect(
      screen.getByRole('heading', { name: 'Your books' })
    ).toBeInTheDocument();
  });

  it('displays the correct number of books', () => {
    render(<BookList />);

    expect(screen.getByRole('status')).toHaveTextContent(
      `${bookListData.length} ${bookListData.length === 1 ? 'book' : 'books'}`
    );
  });

  it('displays a maximum of ten books per page', () => {
    render(<BookList />);

    expect(screen.getAllByRole('listitem')).toHaveLength(
      Math.min(10, bookListData.length)
    );
  });

  it('disables the previous button on the first page', () => {
    render(<BookList />);

    expect(
      screen.getByRole('button', { name: 'Previous' })
    ).toBeDisabled();
  });

  it('navigates to the next page', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    await user.click(
      screen.getByRole('button', { name: 'Next' })
    );

    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of');

    expect(
      screen.getByRole('button', { name: 'Previous' })
    ).toBeEnabled();
  });

  it('navigates back to the previous page', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    await user.click(
      screen.getByRole('button', { name: 'Next' })
    );

    await user.click(
      screen.getByRole('button', { name: 'Previous' })
    );

    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of');
  });

  it('opens the add book popup', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Add Book' })
    );

    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('closes the add book popup', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    await user.click(
      screen.getByRole('button', { name: 'Add Book' })
    );

    const popup = screen.getByRole('dialog');

    await user.click(
      within(popup).getByRole('button', { name: 'Cancel' })
    );

    expect(popup).not.toBeVisible();
  });

  it('adds a new book to the beginning of the list', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    await user.click(
      screen.getByRole('button', { name: 'Add Book' })
    );

    const popup = screen.getByRole('dialog');

    await user.type(
      within(popup).getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      within(popup).getByLabelText('Author'),
      'Test Author'
    );

    await user.click(
      within(popup).getByRole('button', { name: 'Save book' })
    );

    const items = screen.getAllByRole('listitem');

    expect(items[0]).toHaveTextContent('Test Book');

    expect(screen.getByRole('status')).toHaveTextContent(
      `${bookListData.length + 1} books`
    );

    expect(popup).not.toBeVisible();
  });

  it('returns to the first page after adding a book', async () => {
    const user = userEvent.setup();

    render(<BookList />);

    await user.click(
      screen.getByRole('button', { name: 'Next' })
    );

    expect(screen.getByRole('status')).toHaveTextContent('Page 2 of');

    await user.click(
      screen.getByRole('button', { name: 'Add Book' })
    );

    const popup = screen.getByRole('dialog');

    await user.type(
      within(popup).getByLabelText('Title'),
      'New Book'
    );

    await user.type(
      within(popup).getByLabelText('Author'),
      'New Author'
    );

    await user.click(
      within(popup).getByRole('button', { name: 'Save book' })
    );

    expect(screen.getByRole('status')).toHaveTextContent('Page 1 of');

    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent(
      'New Book'
    );
  });
});