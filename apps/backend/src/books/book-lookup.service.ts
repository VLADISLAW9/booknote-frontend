import { Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import process from 'node:process';

import type { BookLookupDto } from './dto/book-lookup.dto';

import { validateIsbn } from './isbn';

interface OpenEdition {
  authors?: { name: string }[];
  cover?: { large?: string; medium?: string };
  number_of_pages?: number;
  publish_date?: string;
  publishers?: { name: string }[];
  subjects?: { name: string }[];
  title: string;
}

interface GoogleEdition {
  authors?: string[];
  categories?: string[];
  description?: string;
  imageLinks?: { thumbnail?: string };
  industryIdentifiers?: { identifier: string }[];
  pageCount?: number;
  publishedDate?: string;
  publisher?: string;
  title: string;
}

@Injectable()
export class BookLookupService {
  async lookup(input: string): Promise<BookLookupDto> {
    const isbn = validateIsbn(input);
    let unavailable = false;
    for (const search of [this.openLibrary, this.googleBooks]) {
      try {
        const book = await search(isbn);
        if (book) return book;
      } catch {
        unavailable = true;
      }
    }
    if (unavailable) throw new ServiceUnavailableException('Не удалось проверить все каталоги');
    throw new NotFoundException('Книга не найдена');
  }

  private async openLibrary(isbn: string): Promise<BookLookupDto | undefined> {
    const key = `ISBN:${isbn}`;
    const response = await fetch(
      `https://openlibrary.org/api/books?bibkeys=${key}&format=json&jscmd=data`,
      { signal: AbortSignal.timeout(6000), headers: { 'User-Agent': 'Booknote/1.0' } }
    );
    if (!response.ok) throw new Error('Open Library unavailable');
    const data: Record<string, OpenEdition> = await response.json();
    const edition = data[key];
    if (!edition?.title) return;
    return {
      isbn,
      title: edition.title,
      author: edition.authors?.map((author) => author.name).join(', '),
      genre: edition.subjects?.[0]?.name,
      totalPages: edition.number_of_pages,
      publisher: edition.publishers?.[0]?.name,
      publishedYear: edition.publish_date?.match(/\d{4}/)?.[0],
      cover: edition.cover?.large ?? edition.cover?.medium
    };
  }

  private async googleBooks(isbn: string): Promise<BookLookupDto | undefined> {
    const url = new URL(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`);
    if (process.env.GOOGLE_BOOKS_API_KEY)
      url.searchParams.set('key', process.env.GOOGLE_BOOKS_API_KEY);
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('Google Books unavailable');
    const data: { items?: { volumeInfo: GoogleEdition }[] } = await response.json();
    const edition = data.items?.find((item) =>
      item.volumeInfo.industryIdentifiers?.some((id) => id.identifier === isbn)
    )?.volumeInfo;
    if (!edition?.title) return;
    return {
      isbn,
      title: edition.title,
      author: edition.authors?.join(', '),
      genre: edition.categories?.[0],
      totalPages: edition.pageCount,
      annotation: edition.description,
      publisher: edition.publisher,
      publishedYear: edition.publishedDate?.match(/\d{4}/)?.[0],
      cover: edition.imageLinks?.thumbnail?.replace(/^http:/, 'https:')
    };
  }
}
