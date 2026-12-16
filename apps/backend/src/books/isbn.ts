import { BadRequestException } from '@nestjs/common';

export function validateIsbn(isbn: string) {
  const value = isbn.replace(/[\s-]/g, '');
  if (
    !/^97(?:8\d|9[1-9])\d{9}$/.test(value) ||
    [...value].reduce((sum, digit, index) => sum + Number(digit) * (index % 2 ? 3 : 1), 0) % 10 !==
      0
  ) {
    throw new BadRequestException('Проверьте ISBN-13');
  }
  return value;
}
