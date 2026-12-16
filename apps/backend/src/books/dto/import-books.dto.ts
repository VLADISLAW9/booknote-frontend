import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { ReadingStatus } from '../enums/reading-status.enum';

export class ImportBookDto {
  @ApiProperty({ minLength: 1 })
  title!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  isbn?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publisher?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publishedYear?: string | null;

  @ApiProperty({ minLength: 1 })
  author!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  genre?: string | null;

  @ApiPropertyOptional({ type: 'integer', minimum: 0, nullable: true })
  totalPages?: number | null;

  @ApiPropertyOptional({ type: 'integer', minimum: 0, nullable: true })
  currentPage?: number | null;

  @ApiPropertyOptional({ enum: ReadingStatus, nullable: true })
  readingStatus?: ReadingStatus | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  cover?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  annotation?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2026-06-01T00:00:00.000Z' })
  startedAt?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: '2026-06-30T00:00:00.000Z' })
  finishedAt?: string | null;
}

export class ImportBooksDto {
  @ApiProperty({ type: Number, enum: [1] })
  version!: 1;

  @ApiProperty({ type: [ImportBookDto] })
  books!: ImportBookDto[];
}

export class ImportBooksResponseDto {
  @ApiProperty({ example: 12 })
  importedCount!: number;
}
