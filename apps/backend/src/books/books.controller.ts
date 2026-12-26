import type { Request, Response } from 'express';

import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { filter, fromEvent, map, merge, Subject, take, timer } from 'rxjs';

import type { AuthenticatedRequest } from '../auth/types/authenticated-request';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  ApiWrappedErrorResponse,
  ApiWrappedSuccessResponse
} from '../common/swagger/api-response.decorators';
import { BookLookupService } from './book-lookup.service';
import { BooksService } from './books.service';
import { BookLookupDto } from './dto/book-lookup.dto';
import { BookResponseDto } from './dto/book-response.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { GetBooksQueryDto } from './dto/get-books-query.dto';
import { ImportBooksDto, ImportBooksResponseDto } from './dto/import-books.dto';
import { LibraryRevisionDto } from './dto/library-revision.dto';
import { SyncBookDto, SyncBookResponseDto } from './dto/sync-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@ApiTags('Books')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('books')
export class BooksController {
  private readonly initialRevision = randomUUID();
  private readonly revisions = new Map<string, string>();
  private readonly changes = new Subject<string>();

  constructor(
    private readonly booksService: BooksService,
    private readonly lookupService: BookLookupService
  ) {}

  private async publish<T>(userId: string, write: Promise<T>) {
    const result = await write;
    this.revisions.set(userId, randomUUID());
    this.changes.next(userId);
    return result;
  }

  // A bounded long poll also works through Capacitor's native HTTP bridge.
  @ApiOperation({ summary: 'Wait for changes to the current user library' })
  @ApiQuery({ name: 'since', type: String, required: false })
  @ApiWrappedSuccessResponse({
    status: 200,
    description: 'Current library revision.',
    type: LibraryRevisionDto
  })
  @Header('Cache-Control', 'private, no-store')
  @Get('changes')
  waitForChanges(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
    @Query('since') since?: string
  ) {
    if (!request.user) throw new UnauthorizedException('User is not authenticated');
    const userId = request.user.id;
    const current = () => ({ revision: this.revisions.get(userId) ?? this.initialRevision });
    if (since !== current().revision) return current();
    return merge(
      this.changes.pipe(filter((owner) => owner === userId)),
      timer(20_000),
      fromEvent(response, 'close')
    ).pipe(take(1), map(current));
  }

  @ApiOperation({ summary: 'Look up an edition by ISBN-13' })
  @ApiWrappedSuccessResponse({ status: 200, description: 'Edition found.', type: BookLookupDto })
  @Get('isbn/:isbn')
  lookup(@Param('isbn') isbn: string) {
    return this.lookupService.lookup(isbn);
  }

  @ApiOperation({ summary: 'Get current user books' })
  @ApiWrappedSuccessResponse({
    status: 200,
    description: 'Books returned.',
    type: BookResponseDto,
    isArray: true
  })
  @ApiWrappedErrorResponse({
    status: 401,
    description: 'Bearer token is missing or invalid.',
    example: 'Токен авторизации отсутствует или недействителен'
  })
  @Get()
  findAll(@Query() query: GetBooksQueryDto, @Req() request: Request) {
    const user = (request as AuthenticatedRequest).user;

    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return this.booksService.findAll(user.id, query);
  }

  @ApiOperation({ summary: 'Get one current user book by id' })
  @ApiParam({ name: 'id', description: 'Book id' })
  @ApiWrappedSuccessResponse({
    status: 200,
    description: 'Book returned.',
    type: BookResponseDto
  })
  @ApiWrappedErrorResponse({
    status: 404,
    description: 'Book was not found.',
    example: 'Книга не найдена'
  })
  @Get(':id')
  findOne(@Param('id') id: string, @Req() request: Request) {
    const user = (request as AuthenticatedRequest).user;

    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return this.booksService.findOne(user.id, id);
  }

  @ApiOperation({ summary: 'Delete current user book by id' })
  @ApiParam({ name: 'id', description: 'Book id' })
  @ApiWrappedSuccessResponse({
    status: 200,
    description: 'Book deleted.',
    nullable: true
  })
  @ApiWrappedErrorResponse({
    status: 404,
    description: 'Book was not found.',
    example: 'Книга не найдена'
  })
  @Delete(':id')
  remove(@Param('id') id: string, @Req() request: Request) {
    const user = (request as AuthenticatedRequest).user;

    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return this.publish(user.id, this.booksService.remove(user.id, id));
  }

  @ApiOperation({ summary: 'Partially update current user book by id' })
  @ApiParam({ name: 'id', description: 'Book id' })
  @ApiWrappedSuccessResponse({
    status: 200,
    description: 'Book updated.',
    type: BookResponseDto
  })
  @ApiWrappedErrorResponse({
    status: 404,
    description: 'Book was not found.',
    example: 'Книга не найдена'
  })
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateBookDto, @Req() request: Request) {
    const user = (request as AuthenticatedRequest).user;

    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return this.publish(user.id, this.booksService.update(user.id, id, dto));
  }

  @ApiOperation({ summary: 'Apply an offline change to the current user library' })
  @ApiWrappedSuccessResponse({
    status: 201,
    description: 'Change synchronized.',
    type: SyncBookResponseDto
  })
  @ApiWrappedErrorResponse({ status: 409, description: 'The book was modified on another device.' })
  @Post('sync')
  sync(@Body() dto: SyncBookDto, @Req() request: AuthenticatedRequest) {
    if (!request.user) throw new UnauthorizedException('User is not authenticated');
    return this.publish(request.user.id, this.booksService.sync(request.user.id, dto));
  }

  @ApiOperation({ summary: 'Import books into the current user library' })
  @ApiWrappedSuccessResponse({
    status: 201,
    description: 'Books imported.',
    type: ImportBooksResponseDto
  })
  @ApiWrappedErrorResponse({
    status: 400,
    description: 'Invalid library backup.',
    example: 'Нужен JSON-файл библиотеки Booknote версии 1'
  })
  @Post('import')
  importBooks(@Body() dto: ImportBooksDto, @Req() request: AuthenticatedRequest) {
    if (!request.user) throw new UnauthorizedException('User is not authenticated');
    return this.publish(request.user.id, this.booksService.importBooks(request.user.id, dto));
  }

  @ApiOperation({ summary: 'Add a book to current user library' })
  @ApiWrappedSuccessResponse({
    status: 201,
    description: 'Book created.',
    type: BookResponseDto
  })
  @ApiWrappedErrorResponse({
    status: 400,
    description: 'Invalid book payload.',
    example: 'Данные книги указаны некорректно'
  })
  @Post()
  create(@Body() dto: CreateBookDto, @Req() request: Request) {
    const user = (request as AuthenticatedRequest).user;

    if (!user) {
      throw new UnauthorizedException('User is not authenticated');
    }

    return this.publish(user.id, this.booksService.create(user.id, dto));
  }
}
