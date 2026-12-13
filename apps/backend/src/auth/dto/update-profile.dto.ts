import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ minLength: 1, maxLength: 100 })
  name!: string;

  @ApiProperty({ type: String, format: 'uri', maxLength: 2048, nullable: true })
  avatarUrl!: string | null;
}
