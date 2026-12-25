import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Book } from '../../types/Book';
import { BookItem } from './BookItem';

const book: Book = {
  uuid: 'test-book-1',
  title: 'Test Book',
  author: 'Test Author',
  description: 'This is a test book description.',
  imageUrl: 'https://example.com/cover.jpg',
};

describe('BookItem', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the book title', () => {
    render(<BookItem {...book} />);

    expect(
      screen.getByRole('heading', { name: book.title })
    ).toBeInTheDocument();
  });

  it('renders the book author', () => {
    render(<BookItem {...book} />);

    expect(
      screen.getByText(book.author)
    ).toBeInTheDocument();
  });

  it('renders the book cover', () => {
    render(<BookItem {...book} />);

    const image = screen.getByRole('img', {
      name: `Cover of ${book.title}`,
    });

    expect(image).toHaveAttribute('src', book.imageUrl);
  });

  it('renders a placeholder when the cover is missing', () => {
    render(<BookItem {...book} imageUrl={undefined} />);

    expect(
      screen.getByRole('img', {
        name: `No cover available for ${book.title}`,
      })
    ).toBeVisible();

    expect(
      screen.getByText('No cover available')
    ).toBeVisible();
  });

  it('renders a placeholder when the cover URL is empty', () => {
    render(<BookItem {...book} imageUrl="   " />);

    expect(
      screen.getByText('No cover available')
    ).toBeVisible();
  });

  it('renders the description by default', () => {
    render(<BookItem {...book} />);

    expect(
      screen.getByText(book.description!)
    ).toBeVisible();
  });

  it('hides the description when the toggle button is clicked', async () => {
    const user = userEvent.setup();

    render(<BookItem {...book} />);

    await user.click(
      screen.getByRole('button', {
        name: `Hide description for ${book.title}`,
      })
    );

    expect(
      screen.getByText(book.description!)
    ).not.toBeVisible();

    expect(
      screen.getByRole('button', {
        name: `Show description for ${book.title}`,
      })
    ).toBeVisible();
  });

  it('shows the description again when the toggle button is clicked', async () => {
    const user = userEvent.setup();

    render(<BookItem {...book} />);

    await user.click(
      screen.getByRole('button', {
        name: `Hide description for ${book.title}`,
      })
    );

    await user.click(
      screen.getByRole('button', {
        name: `Show description for ${book.title}`,
      })
    );

    expect(
      screen.getByText(book.description!)
    ).toBeVisible();
  });

  it('renders a fallback when the description is missing', () => {
    render(<BookItem {...book} description={undefined} />);

    expect(
      screen.getByText('No description available.')
    ).toBeVisible();
  });

  it('renders a fallback when the description contains only whitespace', () => {
    render(<BookItem {...book} description="   " />);

    expect(
      screen.getByText('No description available.')
    ).toBeVisible();
  });

  it('does not render a toggle button when the description is missing', () => {
    render(<BookItem {...book} description={undefined} />);

    expect(
      screen.queryByRole('button')
    ).not.toBeInTheDocument();
  });

  it('updates aria-expanded when toggling the description', async () => {
    const user = userEvent.setup();

    render(<BookItem {...book} />);

    const button = screen.getByRole('button', {
      name: `Hide description for ${book.title}`,
    });

    expect(button).toHaveAttribute('aria-expanded', 'true');

    await user.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);

    expect(button).toHaveAttribute('aria-expanded', 'true');
  });

  it('links the toggle button to the description', () => {
    render(<BookItem {...book} />);

    const button = screen.getByRole('button');
    const description = screen.getByText(book.description!);

    expect(button).toHaveAttribute('aria-controls', description.id);
  });

  it('resolves local cover URLs using the application base URL', () => {
    render(<BookItem {...book} imageUrl="/books/cover.jpg" />);

    expect(
      screen.getByRole('img', {
        name: `Cover of ${book.title}`,
      })
    ).toHaveAttribute(
      'src',
      `${import.meta.env.BASE_URL}books/cover.jpg`
    );
  });
});