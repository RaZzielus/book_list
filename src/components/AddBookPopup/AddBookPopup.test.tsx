import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AddBookPopup } from './AddBookPopup';

describe('AddBookPopup', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function renderPopup(isOpen = true) {
    const onSave = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <AddBookPopup
        isOpen={isOpen}
        onSave={onSave}
        onClose={onClose}
      />
    );

    return { user, onSave, onClose };
  }

  it('hides the popup when isOpen is false', () => {
    renderPopup(false);

    expect(
      screen.getByRole('dialog', { hidden: true })
    ).not.toBeVisible();
  });

  it('displays the popup when isOpen is true', () => {
    renderPopup();

    expect(screen.getByRole('dialog')).toBeVisible();
  });

  it('renders all form fields', () => {
    renderPopup();

    expect(screen.getByLabelText('Title')).toBeVisible();
    expect(screen.getByLabelText('Author')).toBeVisible();
    expect(screen.getByLabelText(/Description/)).toBeVisible();
    expect(screen.getByLabelText(/Cover URL/)).toBeVisible();
  });

  it('calls onClose when Cancel is clicked', async () => {
    const { user, onClose } = renderPopup();

    await user.click(
      screen.getByRole('button', { name: 'Cancel' })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the close button is clicked', async () => {
    const { user, onClose } = renderPopup();

    await user.click(
      screen.getByRole('button', { name: 'Close add book' })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when Escape is pressed', async () => {
    const { user, onClose } = renderPopup();

    await user.click(screen.getByLabelText('Title'));
    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('validates required fields when the form is empty', async () => {
    const { user, onSave } = renderPopup();

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Title')).toBeInvalid();
      expect(screen.getByLabelText('Author')).toBeInvalid();
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects a title longer than 200 characters', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'a'.repeat(201)
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Title')).toBeInvalid();
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects an author longer than 120 characters', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'a'.repeat(121)
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(screen.getByLabelText('Author')).toBeInvalid();
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects a description longer than 2000 characters', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.click(screen.getByLabelText(/Description/));
    await user.paste('a'.repeat(2001));

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Description/)).toBeInvalid();
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects an invalid image URL', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.type(
      screen.getByLabelText(/Cover URL/),
      'invalid-url'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    expect(
      await screen.findByText('Enter a valid image URL.')
    ).toBeVisible();

    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects unsupported image URL protocols', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.type(
      screen.getByLabelText(/Cover URL/),
      'ftp://example.com/cover.jpg'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    expect(
      await screen.findByText(
        'Enter a valid HTTP or HTTPS image URL (up to 2,048 characters).'
      )
    ).toBeVisible();

    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves a book without optional fields', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);

      expect(onSave).toHaveBeenCalledWith({
        title: 'Test Book',
        author: 'Test Author',
        description: undefined,
        imageUrl: undefined,
      });
    });
  });

  it('trims form values before saving', async () => {
    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      '  Test Book  '
    );

    await user.type(
      screen.getByLabelText('Author'),
      '  Test Author  '
    );

    await user.type(
      screen.getByLabelText(/Description/),
      '  Test Description  '
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        title: 'Test Book',
        author: 'Test Author',
        description: 'Test Description',
        imageUrl: undefined,
      });
    });
  });

  it('resets the form after successful submission', async () => {
    const { user, onSave } = renderPopup();

    const title = screen.getByLabelText('Title');
    const author = screen.getByLabelText('Author');

    await user.type(title, 'Test Book');
    await user.type(author, 'Test Author');

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledTimes(1);
      expect(title).toHaveValue('');
      expect(author).toHaveValue('');
    });
  });

  it('displays an error when saving fails', async () => {
    const { user, onSave } = renderPopup();

    onSave.mockImplementation(() => {
      throw new Error('Save failed');
    });

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    expect(
      await screen.findByText(
        'Could not save this book. Please try again.'
      )
    ).toBeVisible();

    expect(
      screen.getByRole('button', { name: 'Save book' })
    ).toBeEnabled();
  });

  it('rejects an image that cannot be loaded', async () => {
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(value: string) {
        if (value) {
          queueMicrotask(() => {
            this.onerror?.();
          });
        }
      }
    }

    vi.stubGlobal('Image', MockImage);

    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.type(
      screen.getByLabelText(/Cover URL/),
      'https://example.com/cover.jpg'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    expect(
      await screen.findByText(
        'Could not load this image. Use a direct, publicly accessible image URL.'
      )
    ).toBeVisible();

    expect(onSave).not.toHaveBeenCalled();
  });

  it('saves a book with a valid image URL', async () => {
    class MockImage {
      naturalWidth = 112;
      naturalHeight = 160;

      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      set src(value: string) {
        if (value) {
          queueMicrotask(() => {
            this.onload?.();
          });
        }
      }
    }

    vi.stubGlobal('Image', MockImage);

    const { user, onSave } = renderPopup();

    await user.type(
      screen.getByLabelText('Title'),
      'Test Book'
    );

    await user.type(
      screen.getByLabelText('Author'),
      'Test Author'
    );

    await user.type(
      screen.getByLabelText(/Cover URL/),
      'https://example.com/cover.jpg'
    );

    await user.click(
      screen.getByRole('button', { name: 'Save book' })
    );

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        title: 'Test Book',
        author: 'Test Author',
        description: undefined,
        imageUrl: 'https://example.com/cover.jpg',
      });
    });
  });
});