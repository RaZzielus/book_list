<<<<<<< HEAD
# React Book List

A simple book list application built with React, TypeScript, Vite, and CSS.

## Installation

```bash
nvm install
nvm use
npm ci
npm run dev
```

## Features

- Initial collection of 32 books with local cover images.
- Pagination with six books per page.
- Show/hide book descriptions.
- Add Book popup with form validation.
- Optional description and cover URL.
- Responsive layout.

New books appear at the beginning of the list. All data is stored in memory and resets when the page is refreshed.

## Testing

Tests are written using Vitest and React Testing Library.

```bash
npm test
```

## Lint and build

```bash
npm run lint
npm run build
npm run preview
```

## Project structure

```text
src/
├── components/
│   ├── AddBookPopup/
│   ├── BookItem/
│   └── BookList/
├── helpers/
├── mockedData/
└── types/
```

Book cover images are sourced from Open Library and stored locally.
=======
# book_list
Book list assesment
>>>>>>> 8ba623fdfc9fe155a3f805da241b66b1f74bfa40
