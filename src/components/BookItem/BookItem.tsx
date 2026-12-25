import { useState } from 'react';
import type { Book } from '../../types/Book';
import './BookItem.css';

export function BookItem({ uuid, title, author, description, imageUrl }: Book) {
  const [isDescriptionVisible, setIsDescriptionVisible] = useState(true);
  const descriptionText = description?.trim();
  const coverUrl = imageUrl?.trim().replace(/^\/books\//, `${import.meta.env.BASE_URL}books/`);

  function toggleDescription() {
    setIsDescriptionVisible(!isDescriptionVisible);
  }

  return (
    <article className="book-item" aria-labelledby={`${uuid}-title`}>
      {coverUrl ? (
        <img
          className="book-item__cover"
          src={coverUrl}
          alt={`Cover of ${title}`}
          width={112}
          height={160}
        />
      ) : (
        <div
          className="book-item__cover book-item__cover--placeholder"
          role="img"
          aria-label={`No cover available for ${title}`}
        >
          <span>No cover available</span>
        </div>
      )}

      <div className="book-item__content">
        <h3 id={`${uuid}-title`}>{title}</h3>
        {author && <p className="book-item__author">{author}</p>}
        <p
          id={`${uuid}-description`}
          className="book-item__description"
          hidden={Boolean(descriptionText) && !isDescriptionVisible}
        >
          {descriptionText || 'No description available.'}
        </p>
        {descriptionText && (
          <button
            className="book-item__toggle"
            type="button"
            aria-expanded={isDescriptionVisible}
            aria-controls={`${uuid}-description`}
            aria-label={`${isDescriptionVisible ? 'Hide' : 'Show'} description for ${title}`}
            onClick={toggleDescription}
          >
            {isDescriptionVisible ? 'Hide description' : 'Show description'}
          </button>
        )}
      </div>
    </article>
  );
}
