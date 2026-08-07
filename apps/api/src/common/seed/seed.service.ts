import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { Role } from '../enums';

const SALT_ROUNDS = 10;

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(private prisma: PrismaService) {}

  async onApplicationBootstrap() {
    await this.seedUser('Admin User', 'admin@sprint.dev', 'Admin@123', Role.ADMIN);
    await this.seedUser('Member User', 'member@sprint.dev', 'Member@123', Role.MEMBER);
  }

  private async seedUser(name: string, email: string, password: string, role: Role) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) return;

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    await this.prisma.user.create({ data: { name, email, passwordHash, role } });
    this.logger.log(`Seeded ${role} user: ${email}`);
  }
}
