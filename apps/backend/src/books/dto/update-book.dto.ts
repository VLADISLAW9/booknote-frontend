import { ApiPropertyOptional } from '@nestjs/swagger';

import { READING_STATUS_VALUES, ReadingStatus } from '../enums/reading-status.enum';

export class UpdateBookDto {
  @ApiPropertyOptional({ example: 'Clean Architecture' })
  title?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  isbn?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publisher?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publishedYear?: string | null;

  @ApiPropertyOptional({ example: 'Robert C. Martin' })
  author?: string;

  @ApiPropertyOptional({ example: 'Software Engineering' })
  genre?: string;

  @ApiPropertyOptional({
    example: 432,
    minimum: 0,
    description: '0 when the page count is unknown'
  })
  totalPages?: number;

  @ApiPropertyOptional({ example: 120, minimum: 0 })
  currentPage?: number;

  @ApiPropertyOptional({
    example: ReadingStatus.Read,
    enum: READING_STATUS_VALUES,
    enumName: 'ReadingStatus'
  })
  readingStatus?: ReadingStatus;

  @ApiPropertyOptional({
    example: 'https://example.com/cover.jpg',
    type: String,
    nullable: true
  })
  cover?: string | null;

  @ApiPropertyOptional({
    example: 'Book about software architecture.',
    type: String,
    nullable: true
  })
  annotation?: string | null;

  @ApiPropertyOptional({ example: '2026-06-01', type: String, nullable: true })
  startedAt?: string | null;

  @ApiPropertyOptional({ example: '2026-06-30', type: String, nullable: true })
  finishedAt?: string | null;
}
