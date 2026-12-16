import type { Request } from 'express';

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';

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
import { UpdateBookDto } from './dto/update-book.dto';

@ApiTags('Books')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('books')
export class BooksController {
  constructor(
    private readonly booksService: BooksService,
    private readonly lookupService: BookLookupService
  ) {}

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

    return this.booksService.remove(user.id, id);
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

    return this.booksService.update(user.id, id, dto);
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
    return this.booksService.importBooks(request.user.id, dto);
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

    return this.booksService.create(user.id, dto);
  }
}
