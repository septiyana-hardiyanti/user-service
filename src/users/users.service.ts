import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  password: string;
}

// Data user tanpa password (yang boleh dikirim ke service lain)
export type PublicUser = Omit<User, 'password'>;

@Injectable()
export class UsersService {
  private users: User[] = [];
  private nextId = 1;

  // Hanya untuk pengujian timeout (504): jalankan dengan DELAY_MS=7000
  private readonly delayMs = Number(process.env.DELAY_MS ?? 0);

  private toPublic({ password, ...rest }: User): PublicUser {
    return rest;
  }

  create(dto: CreateUserDto): PublicUser {
    const user: User = { id: this.nextId++, role: 'user', ...dto };
    this.users.push(user);
    return this.toPublic(user);
  }

  findAll(): PublicUser[] {
    return this.users.map((u) => this.toPublic(u));
  }

  async findOne(id: number): Promise<PublicUser> {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      throw new NotFoundException(`User dengan ID ${id} tidak ditemukan`);
    }
    return this.toPublic(user);
  }
}
