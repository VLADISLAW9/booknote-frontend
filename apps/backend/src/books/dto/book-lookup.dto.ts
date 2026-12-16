import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class BookLookupDto {
  @ApiProperty()
  isbn!: string;

  @ApiProperty()
  title!: string;

  @ApiPropertyOptional()
  author?: string;

  @ApiPropertyOptional()
  genre?: string;

  @ApiPropertyOptional()
  totalPages?: number;

  @ApiPropertyOptional()
  annotation?: string;

  @ApiPropertyOptional()
  cover?: string;

  @ApiPropertyOptional()
  publisher?: string;

  @ApiPropertyOptional()
  publishedYear?: string;
}
