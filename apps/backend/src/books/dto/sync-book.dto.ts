import { ApiProperty } from '@nestjs/swagger';

import { BookResponseDto } from './book-response.dto';
import { ImportBookDto } from './import-books.dto';

export class SyncBookDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ format: 'uuid' })
  userId!: string;

  @ApiProperty({ type: ImportBookDto, nullable: true })
  before!: ImportBookDto | null;

  @ApiProperty({ type: ImportBookDto, nullable: true })
  after!: ImportBookDto | null;
}

export class SyncBookResponseDto {
  @ApiProperty({ type: BookResponseDto, nullable: true })
  book!: BookResponseDto | null;
}
