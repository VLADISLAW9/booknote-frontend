import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException
} from '@nestjs/common';

import type { User } from '../users/user.entity';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { UpdateProfileDto } from './dto/update-profile.dto';
import type { GoogleAuthService } from './google-auth.service';

import { UsersService } from '../users/users.service';
import { JwtService } from './jwt.service';
import { PasswordService } from './password.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService
  ) {}

  async register(dto: RegisterDto) {
    this.validateRegisterDto(dto);

    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.usersService.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const passwordHash = await this.passwordService.hash(dto.password);
    const user = await this.usersService.create({
      email,
      name: dto.name.trim(),
      passwordHash
    });

    return this.createAuthResponse(user);
  }

  async login(dto: LoginDto) {
    this.validateLoginDto(dto);

    const email = dto.email.trim().toLowerCase();
    const user = await this.usersService.findByEmail(email);

    if (!user?.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const isPasswordValid = await this.passwordService.verify(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.createAuthResponse(user);
  }

  async loginWithGoogle(identity: Awaited<ReturnType<GoogleAuthService['getIdentity']>>) {
    if (!this.isEmail(identity.email)) throw new UnauthorizedException('Invalid Google email');

    const user = await this.usersService.findOrCreateGoogleUser(identity);
    if (!user) throw new ConflictException('User with this email already exists');

    return this.createAuthResponse(user);
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const name = typeof dto?.name === 'string' ? dto.name.trim() : '';
    if (!name || name.length > 100) throw new BadRequestException('Укажите имя до 100 символов');

    if (dto.avatarUrl === null) {
      return this.usersService.updateProfile(userId, { name, avatarUrl: null });
    }
    if (typeof dto.avatarUrl !== 'string')
      throw new BadRequestException('Укажите ссылку на аватар');

    const url = URL.parse(dto.avatarUrl.trim());
    if (
      !url ||
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.href.length > 2048
    ) {
      throw new BadRequestException('Укажите ссылку на аватар с HTTP или HTTPS');
    }

    return this.usersService.updateProfile(userId, { name, avatarUrl: url.href });
  }

  async deleteAccount(userId: string, dto: LoginDto): Promise<void> {
    this.validateLoginDto(dto);
    const user = await this.usersService.findById(userId);

    if (
      !user?.passwordHash ||
      user.email !== dto.email.trim().toLowerCase() ||
      !(await this.passwordService.verify(dto.password, user.passwordHash)) ||
      !(await this.usersService.deleteAccount(user.id, user.passwordHash))
    ) {
      throw new UnauthorizedException('Неверный email или пароль');
    }
  }

  async refresh(refreshToken: string | null) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const payload = this.jwtService.verifyRefreshToken(refreshToken);
    const user = await this.usersService.findById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return this.createAuthResponse(user);
  }

  getRefreshTokenMaxAgeMs(): number {
    return this.jwtService.getRefreshTokenMaxAgeMs();
  }

  getAccessTokenMaxAgeMs(): number {
    return this.jwtService.getAccessTokenMaxAgeMs();
  }

  private createAuthResponse(user: User) {
    const publicUser = this.usersService.toPublicUser(user);
    const tokenPayload = {
      sub: publicUser.id,
      email: publicUser.email
    };
    const accessToken = this.jwtService.signAccessToken(tokenPayload);
    const refreshToken = this.jwtService.signRefreshToken(tokenPayload);

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      user: publicUser
    };
  }

  private validateRegisterDto(dto: RegisterDto): void {
    this.validateLoginDto(dto);

    if (typeof dto.name !== 'string' || dto.name.trim().length < 2) {
      throw new BadRequestException('Name must contain at least 2 characters');
    }
  }

  private validateLoginDto(dto: LoginDto): void {
    if (!dto || typeof dto.email !== 'string' || !this.isEmail(dto.email)) {
      throw new BadRequestException('A valid email is required');
    }

    if (typeof dto.password !== 'string' || dto.password.length < 8) {
      throw new BadRequestException('Password must contain at least 8 characters');
    }
  }

  private isEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/.test(value.trim());
  }
}
