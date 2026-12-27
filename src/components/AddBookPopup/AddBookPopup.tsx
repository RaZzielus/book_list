import { useState } from 'react';
import type { FormEvent } from 'react';
import { validate } from '../../helpers/ValidationHelper';
import type { ValidationRule } from '../../helpers/ValidationHelper';
import type { Book } from '../../types/Book';
import './AddBookPopup.css';

type BookFormFields = Omit<Book, 'uuid'>;

type AddBookPopupProps = {
  isOpen: boolean;
  onSave: (book: BookFormFields) => void;
  onClose: () => void;
};

type FormErrors = Partial<
  Record<keyof BookFormFields | 'submit', string>
>;

async function validateImageUrl(imageUrl: string): Promise<string | null> {
  try {
    const url = new URL(imageUrl);

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      imageUrl.length > 2048
    ) {
      return 'Enter a valid HTTP or HTTPS image URL (up to 2,048 characters).';
    }
  } catch {
    return 'Enter a valid image URL.';
  }

  const canLoad = await new Promise<boolean>((resolve) => {
    const image = new Image();
    const timeout = window.setTimeout(() => finish(false), 10000);

    function finish(valid: boolean) {
      window.clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
      image.src = '';
      resolve(valid);
    }

    image.onload = () => {
      finish(image.naturalWidth > 0 && image.naturalHeight > 0);
    };

    image.onerror = () => {
      finish(false);
    };

    image.src = imageUrl;
  });

  if (!canLoad) {
    return 'Could not load this image. Use a direct, publicly accessible image URL.';
  }

  return null;
}

function validateBook(book: BookFormFields): Promise<FormErrors> {
  const rules: Partial<Record<keyof BookFormFields, ValidationRule>> = {
    title: { required: true, maxLength: 200 },
    author: { required: true, maxLength: 120 },
    description: { maxLength: 2000 },
    imageUrl: { customValidationFunc: validateImageUrl },
  };

  return validate(book, rules);
}

function getBookFromForm(form: HTMLFormElement): BookFormFields {
  const values = new FormData(form);

  return {
    title: String(values.get('title') || '').trim(),
    author: String(values.get('author') || '').trim(),
    description: String(values.get('description') || '').trim() || undefined,
    imageUrl: String(values.get('imageUrl') || '').trim() || undefined,
  };
}

export function AddBookPopup({
  isOpen,
  onSave,
  onClose,
}: AddBookPopupProps) {
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const form = event.currentTarget;
    const book = getBookFromForm(form);

    setIsSaving(true);

    try {
      const validationErrors = await validateBook(book);

      setErrors(validationErrors);

      if (Object.keys(validationErrors).length > 0) {
        return;
      }

      onSave(book);
      form.reset();
    } catch {
      setErrors({
        submit: 'Could not save this book. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="add-book-overlay" hidden={!isOpen}>
      <div
        className="add-book-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-book-heading"
        aria-describedby="add-book-intro"
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !isSaving) {
            onClose();
          }
        }}
      >
        <div className="add-book-header">
          <h2 id="add-book-heading">Add a book</h2>

          <button
            className="add-book-close"
            type="button"
            aria-label="Close add book"
            disabled={isSaving}
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <p className="add-book-intro" id="add-book-intro">
          Title and author are required.
        </p>

        <form
          className="add-book-form"
          noValidate
          onSubmit={handleSubmit}
        >
          <fieldset disabled={isSaving}>
            <div className="add-book-field">
              <label htmlFor="add-book-title">Title</label>

              <input
                id="add-book-title"
                name="title"
                required
                aria-invalid={Boolean(errors.title)}
                aria-describedby="add-book-title-message"
              />

              <p
                id="add-book-title-message"
                className={errors.title ? 'add-book-error' : 'add-book-hint'}
              >
                {errors.title || 'Up to 200 characters.'}
              </p>
            </div>

            <div className="add-book-field">
              <label htmlFor="add-book-author">Author</label>

              <input
                id="add-book-author"
                name="author"
                required
                aria-invalid={Boolean(errors.author)}
                aria-describedby="add-book-author-message"
              />

              <p
                id="add-book-author-message"
                className={errors.author ? 'add-book-error' : 'add-book-hint'}
              >
                {errors.author || 'Up to 120 characters.'}
              </p>
            </div>

            <div className="add-book-field">
              <label htmlFor="add-book-description">
                Description <span>(optional)</span>
              </label>

              <textarea
                id="add-book-description"
                name="description"
                aria-invalid={Boolean(errors.description)}
                aria-describedby="add-book-description-message"
              />

              <p
                id="add-book-description-message"
                className={
                  errors.description ? 'add-book-error' : 'add-book-hint'
                }
              >
                {errors.description || 'Up to 2,000 characters.'}
              </p>
            </div>

            <div className="add-book-field">
              <label htmlFor="add-book-image">
                Cover URL <span>(optional)</span>
              </label>

              <input
                id="add-book-image"
                name="imageUrl"
                type="text"
                inputMode="url"
                placeholder="https://example.com/cover.jpg"
                aria-invalid={Boolean(errors.imageUrl)}
                aria-describedby="add-book-image-message"
              />

              <p
                id="add-book-image-message"
                className={
                  errors.imageUrl ? 'add-book-error' : 'add-book-hint'
                }
                role={errors.imageUrl ? 'alert' : undefined}
              >
                {errors.imageUrl || 'A direct HTTP or HTTPS link to an image.'}
              </p>
            </div>
          </fieldset>

          {errors.submit && (
            <p className="add-book-error" role="alert">
              {errors.submit}
            </p>
          )}

          <div className="add-book-actions">
            <button
              className="add-book-cancel"
              type="button"
              disabled={isSaving}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              className="add-book-save"
              type="submit"
              disabled={isSaving}
            >
              {isSaving ? 'Validating…' : 'Save book'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}