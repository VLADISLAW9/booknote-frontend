import { ApiProperty } from '@nestjs/swagger';

export class MobileGoogleLoginDto {
  @ApiProperty({
    description: 'One-time ticket from the system browser',
    minLength: 43,
    maxLength: 43
  })
  ticket!: string;

  @ApiProperty({
    description: 'Verifier generated on the requesting device',
    minLength: 43,
    maxLength: 43
  })
  verifier!: string;
}
