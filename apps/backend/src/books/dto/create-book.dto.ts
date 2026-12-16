import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { READING_STATUS_VALUES, ReadingStatus } from '../enums/reading-status.enum';

export class CreateBookDto {
  @ApiProperty({ example: 'Clean Architecture' })
  title!: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  isbn?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publisher?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  publishedYear?: string | null;

  @ApiProperty({ example: 'Robert C. Martin' })
  author!: string;

  @ApiProperty({ example: 'Software Engineering' })
  genre!: string;

  @ApiProperty({ example: 432, minimum: 0, description: '0 when the page count is unknown' })
  totalPages!: number;

  @ApiPropertyOptional({ example: 120, minimum: 0, default: 0 })
  currentPage?: number;

  @ApiPropertyOptional({
    example: ReadingStatus.Reading,
    enum: READING_STATUS_VALUES,
    enumName: 'ReadingStatus',
    default: ReadingStatus.NotRead
  })
  readingStatus?: ReadingStatus;

  @ApiPropertyOptional({ example: 'https://example.com/cover.jpg' })
  cover?: string;

  @ApiPropertyOptional({ example: 'Book about software architecture.' })
  annotation?: string;

  @ApiPropertyOptional({ example: '2026-06-01' })
  startedAt?: string;

  @ApiPropertyOptional({ example: '2026-06-30' })
  finishedAt?: string;
}
