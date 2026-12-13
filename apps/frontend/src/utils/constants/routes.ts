export const ROUTES = {
  BOOKS: '/books',
  AUTH: '/auth',
  BOOK_ADD: '/books/add',
  BOOK: (id: string) => `/books/${id}`,
  BOOK_EDIT: (id: string) => `/books/${id}/edit`,
  PROFILE: '/profile'
} as const;
