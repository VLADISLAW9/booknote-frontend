import type { Repository } from 'typeorm';

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import type { CreateUserInput, PublicUser } from './user.entity';

import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>
  ) {}

  async create(input: CreateUserInput): Promise<User> {
    const user = this.usersRepository.create(input);

    return this.usersRepository.save(user);
  }

  async findOrCreateGoogleUser(identity: Pick<User, 'email' | 'name'> & { googleSubject: string }) {
    const where = { googleSubject: identity.googleSubject };
    const existingUser = await this.usersRepository.findOneBy(where);
    if (existingUser) return existingUser;

    await this.usersRepository.createQueryBuilder().insert().values(identity).orIgnore().execute();
    return this.usersRepository.findOneBy(where);
  }

  async deleteAccount(id: string, passwordHash: string): Promise<boolean> {
    const result = await this.usersRepository.delete({ id, passwordHash });
    return Boolean(result.affected);
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = email.trim().toLowerCase();

    return this.usersRepository.findOne({ where: { email: normalizedEmail } });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async updateProfile(id: string, profile: Pick<User, 'avatarUrl' | 'name'>): Promise<PublicUser> {
    await this.usersRepository.update(id, profile);
    const user = await this.findById(id);
    if (!user) throw new UnauthorizedException('User no longer exists');

    return this.toPublicUser(user);
  }

  toPublicUser(user: User): PublicUser {
    const publicUser = { ...user };

    delete (publicUser as Partial<User>).passwordHash;
    delete (publicUser as Partial<User>).googleSubject;

    return publicUser;
  }
}
