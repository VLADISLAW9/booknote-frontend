import { ApiProperty } from '@nestjs/swagger';

export class LibraryRevisionDto {
  @ApiProperty({ format: 'uuid' })
  revision!: string;
}
