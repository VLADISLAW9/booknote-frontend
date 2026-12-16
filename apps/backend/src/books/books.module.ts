import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { BookLookupService } from './book-lookup.service';
import { Book } from './book.entity';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';

@Module({
  imports: [TypeOrmModule.forFeature([Book]), AuthModule, UsersModule],
  controllers: [BooksController],
  providers: [BooksService, BookLookupService]
})
export class BooksModule {}
