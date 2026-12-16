import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { hash } from 'argon2';
import { Request, Response } from 'express';
import { REFRESH_TOKEN_NAME } from 'src/constants/tokens.constants';
import { NodemailerService } from 'src/nodemailer/nodemailer.service';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private nodemailer: NodemailerService,
    private jwt: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async getById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) throw new NotFoundException(`User not found`);

    return user;
  }

  async getByEmail(email: string) {
    return await this.prisma.user.findUnique({
      where: {
        email,
      },
    });
  }

  async getByEmailForPasswordRecover(email: string, req: Request) {
    const user = await this.getByEmail(email);

    if (user) {
      await this.nodemailer.sendLink(
        {
          email,
        },
        req,
      );
    }

    // Always report success so this endpoint cannot be used to check
    // which emails are registered.
    return {
      success: true,
    };
  }

  async getProfile(id: string) {
    const profile = await this.getById(id);

    const { password, ...rest } = profile;

    return rest;
  }

  async create(dto: CreateUserDto) {
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        fullName: dto.fullName,
        password: await hash(dto.password),
        imgLink: '',
      },
    });

    return user;
  }

  async update(id: string, dto: UpdateUserDto) {
    // Build the update from an explicit allowlist instead of spreading
    // the DTO, so extra fields in the request body (id, createdAt, ...)
    // cannot be mass-assigned onto the user record.
    const data: {
      fullName?: string;
      email?: string;
      imgLink?: string;
      password?: string;
    } = {};

    if (dto.fullName !== undefined) data.fullName = dto.fullName;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.imgLink !== undefined) data.imgLink = dto.imgLink;
    if (dto.password) data.password = await hash(dto.password);

    const user = await this.prisma.user.update({
      where: {
        id,
      },
      data,
      select: {
        fullName: true,
        imgLink: true,
        email: true,
      },
    });

    return user;
  }

  async delete(id: string, res: Response) {
    const user = await this.getById(id);
    await this.removeRefreshTokenFromResponse(res);
    await this.prisma.user.delete({
      where: {
        id: user.id,
      },
    });

    // Do not return the deleted record: it contains the password hash.
    return { message: 'Successfully deleted' };
  }

  async searchByEmail(email: string, currentUserId: string) {
    if (!email?.trim()) {
      return [];
    }

    const users = await this.prisma.user.findMany({
      where: {
        email: {
          // Stored emails keep their original case, so a case-sensitive
          // `contains` on a lowercased query misses mixed-case emails.
          contains: email.trim(),
          mode: 'insensitive',
        },
        id: {
          not: currentUserId,
        },
      },
      select: {
        fullName: true,
        email: true,
        imgLink: true,
        id: true,
      },
      take: 20,
    });

    return users;
  }

  async updatePassword(dto: UpdatePasswordDto, res: Response) {
    const { token, password } = dto;

    if (!password) {
      throw new BadRequestException('Password is required');
    }

    const tokenData = await this.verifyRecoverToken(token);

    const updated = await this.prisma.user.update({
      where: {
        email: tokenData.email,
      },
      data: {
        password: await hash(password),
      },
      // Never return the password hash to the client.
      select: {
        id: true,
        fullName: true,
        email: true,
        imgLink: true,
      },
    });

    return updated;
  }

  async verifyToken(token: string) {
    return this.verifyRecoverToken(token);
  }

  private async verifyRecoverToken(token: string) {
    try {
      return await this.jwt.verifyAsync(token, {
        secret: this.configService.get('RECOVER_PASSWORD_TOKEN'),
      });
    } catch {
      // jwt verification throws on invalid/expired tokens; surface
      // that as a 401 instead of an unhandled 500.
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  removeRefreshTokenFromResponse(res: Response) {
    res.cookie(REFRESH_TOKEN_NAME, '', {
      httpOnly: true,
      domain: 'localhost',
      expires: new Date(0),
      secure: true,
      sameSite: 'none',
    });
  }
}
