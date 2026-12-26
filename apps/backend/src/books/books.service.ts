import type { Repository } from 'typeorm';

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull } from 'typeorm';

import type { CreateBookDto } from './dto/create-book.dto';
import type { GetBooksQueryDto } from './dto/get-books-query.dto';
import type { ImportBookDto, ImportBooksDto } from './dto/import-books.dto';
import type { SyncBookDto } from './dto/sync-book.dto';
import type { UpdateBookDto } from './dto/update-book.dto';

import { Book } from './book.entity';
import { READING_STATUS_VALUES, ReadingStatus } from './enums/reading-status.enum';
import { validateIsbn } from './isbn';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>
  ) {}

  async create(userId: string, dto: CreateBookDto): Promise<Book> {
    const input = this.validateCreateBookDto(dto);
    const book = this.booksRepository.create({
      ...input,
      userId
    });

    return this.booksRepository.save(book);
  }

  async sync(userId: string, dto: SyncBookDto) {
    if (dto?.userId !== userId) throw new ForbiddenException('Сменился аккаунт');
    if (
      typeof dto.id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(dto.id) ||
      (!dto.before && !dto.after) ||
      typeof dto.before !== 'object' ||
      typeof dto.after !== 'object' ||
      Array.isArray(dto.before) ||
      Array.isArray(dto.after)
    )
      throw new BadRequestException('Некорректное изменение книги');

    const where = { id: dto.id, userId };
    const before = dto.before && this.validateCreateBookDto(dto.before);
    const after = dto.after && this.validateCreateBookDto(dto.after);
    // A replay must not overwrite edits made after the original insert.
    if (!before && after) {
      await this.booksRepository
        .createQueryBuilder()
        .insert()
        .values({ ...where, ...after })
        .orIgnore()
        .execute();
      const book = await this.booksRepository.findOneBy(where);
      if (!book) throw new ConflictException('Книга недоступна');
      return { book };
    }

    // A confirmed deletion wins over an edit queued on another device.
    if (!after) {
      await this.booksRepository.delete(where);
      return { book: null };
    }
    if (!before) throw new BadRequestException('Некорректное изменение книги');

    const fields = Object.keys(after) as (keyof typeof after)[];
    const equal = (a: unknown, b: unknown) =>
      Object.is(a instanceof Date ? a.getTime() : a, b instanceof Date ? b.getTime() : b);

    // Re-read after a concurrent write. SQLite timestamps alone cannot distinguish
    // multiple edits in one second, so compare every field we inspected.
    for (let attempt = 0; attempt < 3; attempt++) {
      const current = await this.booksRepository.findOneBy(where);
      if (!current) return { book: null };
      const changes: Partial<Book> = {};
      for (const field of fields) {
        if (equal(before[field], after[field]) || equal(current[field], after[field])) continue;
        if (equal(current[field], before[field])) {
          Object.assign(changes, { [field]: after[field] });
        } else if (field === 'currentPage' && after.currentPage > current.currentPage) {
          // A normal rewind is applied above. Only concurrent progress uses the furthest page.
          changes.currentPage = after.currentPage;
        }
        // Keep the accepted server value if two devices edited the same metadata field.
      }

      if (!Object.keys(changes).length) return { book: current };
      const merged = { ...current, ...changes };
      if (merged.totalPages && merged.currentPage > merged.totalPages)
        changes.currentPage = merged.totalPages;

      const expected = Object.fromEntries(
        fields.map((field) => [field, current[field] ?? IsNull()])
      );
      const result = await this.booksRepository.update({ ...where, ...expected }, changes);
      if (result.affected) return { book: await this.booksRepository.findOneBy(where) };
    }
    throw new ConflictException('Повторите синхронизацию');
  }

  async importBooks(userId: string, dto: ImportBooksDto) {
    if (dto?.version !== 1 || !Array.isArray(dto.books)) {
      throw new BadRequestException('Нужен JSON-файл библиотеки Booknote версии 1');
    }

    const books = dto.books.map((entry, index) => {
      try {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
          throw new BadRequestException('Ожидались данные книги');
        }

        return this.booksRepository.create({
          ...this.validateCreateBookDto(entry),
          userId
        });
      } catch (error) {
        if (!(error instanceof BadRequestException)) throw error;
        throw new BadRequestException(`Книга №${index + 1}: ${error.message}`);
      }
    });

    await this.booksRepository.save(books);
    return { importedCount: books.length };
  }

  async findAll(userId: string, query: GetBooksQueryDto): Promise<Book[]> {
    const queryBuilder = this.booksRepository
      .createQueryBuilder('book')
      .where('book.userId = :userId', { userId })
      .orderBy('book.createdAt', 'DESC');

    const title = this.optionalString(query.title)?.toLowerCase();
    const genre = this.optionalString(query.genre)?.toLowerCase();

    if (query.readingStatus) {
      queryBuilder.andWhere('book.readingStatus = :readingStatus', {
        readingStatus: this.normalizeReadingStatus(query.readingStatus)
      });
    }

    const books = await queryBuilder.getMany();
    if (!title && !genre) return books;

    return books.filter(
      (book) =>
        (!title || book.title.toLowerCase().includes(title)) &&
        (!genre || book.genre.toLowerCase().includes(genre))
    );
  }

  async findOne(userId: string, id: string): Promise<Book> {
    const book = await this.booksRepository.findOne({
      where: {
        id,
        userId
      }
    });

    if (!book) {
      throw new NotFoundException('Book was not found');
    }

    return book;
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await this.booksRepository.delete({
      id,
      userId
    });

    if (!result.affected) {
      throw new NotFoundException('Book was not found');
    }
  }

  async update(userId: string, id: string, dto: UpdateBookDto): Promise<Book> {
    const book = await this.findOne(userId, id);
    const updates = this.validateUpdateBookDto(dto, book);

    Object.assign(book, updates);

    return this.booksRepository.save(book);
  }

  private optionalIsbn(value: unknown) {
    const isbn = this.optionalString(value);
    return isbn ? validateIsbn(isbn) : null;
  }

  private validateCreateBookDto(dto: ImportBookDto) {
    const title = this.requiredString(dto.title, 'Title');
    const author = this.requiredString(dto.author, 'Author');
    const genre = this.optionalString(dto.genre) ?? '';
    const totalPages = this.optionalNonNegativeInteger(dto.totalPages, 'Total pages');
    const currentPage = this.optionalNonNegativeInteger(dto.currentPage, 'Current page');

    if (totalPages > 0 && currentPage > totalPages) {
      throw new BadRequestException('Current page cannot be greater than total pages');
    }

    return {
      title,
      author,
      genre,
      isbn: this.optionalIsbn(dto.isbn),
      publisher: this.optionalString(dto.publisher),
      publishedYear: this.optionalString(dto.publishedYear),
      totalPages,
      currentPage,
      readingStatus: this.normalizeReadingStatus(dto.readingStatus),
      cover: this.optionalString(dto.cover),
      annotation: this.optionalString(dto.annotation),
      startedAt: this.optionalDate(dto.startedAt, 'Started at'),
      finishedAt: this.optionalDate(dto.finishedAt, 'Finished at')
    };
  }

  private validateUpdateBookDto(dto: UpdateBookDto, book: Book) {
    if (!dto || typeof dto !== 'object' || Array.isArray(dto)) {
      throw new BadRequestException('At least one book field is required');
    }

    const updates: Partial<Book> = {};

    if (dto.title !== undefined) {
      updates.title = this.requiredString(dto.title, 'Title');
    }

    if (dto.author !== undefined) {
      updates.author = this.requiredString(dto.author, 'Author');
    }

    if (dto.isbn !== undefined) updates.isbn = this.optionalIsbn(dto.isbn);
    if (dto.publisher !== undefined) updates.publisher = this.optionalString(dto.publisher);
    if (dto.publishedYear !== undefined)
      updates.publishedYear = this.optionalString(dto.publishedYear);
    if (dto.genre !== undefined) {
      updates.genre = this.optionalString(dto.genre) ?? '';
    }

    if (dto.totalPages !== undefined) {
      updates.totalPages = this.optionalNonNegativeInteger(dto.totalPages, 'Total pages');
    }

    if (dto.currentPage !== undefined) {
      updates.currentPage = this.optionalNonNegativeInteger(dto.currentPage, 'Current page');
    }

    const nextTotalPages = updates.totalPages ?? book.totalPages;
    const nextCurrentPage = updates.currentPage ?? book.currentPage;

    if (nextTotalPages > 0 && nextCurrentPage > nextTotalPages) {
      throw new BadRequestException('Current page cannot be greater than total pages');
    }

    if (dto.readingStatus !== undefined) {
      updates.readingStatus = this.normalizeReadingStatus(dto.readingStatus);
    }

    if (dto.cover !== undefined) {
      updates.cover = this.optionalString(dto.cover);
    }

    if (dto.annotation !== undefined) {
      updates.annotation = this.optionalString(dto.annotation);
    }

    if (dto.startedAt !== undefined) {
      updates.startedAt = this.optionalDate(dto.startedAt, 'Started at');
    }

    if (dto.finishedAt !== undefined) {
      updates.finishedAt = this.optionalDate(dto.finishedAt, 'Finished at');
    }

    if (Object.keys(updates).length === 0) {
      throw new BadRequestException('At least one book field is required');
    }

    return updates;
  }

  private requiredString(value: unknown, fieldName: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${fieldName} is required`);
    }

    return value.trim();
  }

  private optionalString(value: unknown): string | null {
    if (value === undefined || value === null || value === '') {
      return null;
    }

    if (typeof value !== 'string') {
      throw new BadRequestException('Optional text fields must be strings');
    }

    return value.trim();
  }

  private optionalNonNegativeInteger(value: unknown, fieldName: string): number {
    if (value === undefined || value === null) {
      return 0;
    }

    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new BadRequestException(`${fieldName} must be a non-negative integer`);
    }

    return value;
  }

  private normalizeReadingStatus(value: unknown): ReadingStatus {
    if (value === undefined || value === null) {
      return ReadingStatus.NotRead;
    }

    if (typeof value !== 'string') {
      throw new BadRequestException('Reading status must be a string');
    }

    const status = value.trim() || ReadingStatus.NotRead;

    if (!READING_STATUS_VALUES.includes(status as ReadingStatus)) {
      throw new BadRequestException(
        'Reading status must be one of: Читаю, Прочитано, Не прочитано'
      );
    }

    return status as ReadingStatus;
  }

  private optionalDate(value: unknown, fieldName: string): Date | null {
    if (value === undefined || value === null || value === '') {
      return null;
    }

    if (typeof value !== 'string') {
      throw new BadRequestException(`${fieldName} must be an ISO date string`);
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`${fieldName} must be a valid date`);
    }

    return date;
  }
}
