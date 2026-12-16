import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { verify } from 'argon2';
import { CreateUserDto } from 'src/user/dto/create-user.dto';
import { Response } from 'express';
import { REFRESH_TOKEN_NAME } from 'src/constants/tokens.constants';

@Injectable()
export class AuthService {
  // Must match the refresh token lifetime issued in issueTokens().
  EXPIRE_DAY_REFRESH_TOKEN = 7;

  constructor(
    private jwt: JwtService,
    private userService: UserService,
  ) {}

  async login(dto: CreateAuthDto) {
    const { password, ...user } = await this.validate(dto);
    const tokens = this.issueTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  async register(dto: CreateUserDto) {
    const oldUser = await this.userService.getByEmail(dto.email);

    if (oldUser) throw new BadRequestException(`Invalid email or password`);

    const { password, ...user } = await this.userService.create(dto);

    const tokens = this.issueTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  async getNewTokens(refreshToken: string) {
    let result: { id: string; type?: string };

    try {
      result = await this.jwt.verifyAsync(refreshToken);
    } catch {
      // verifyAsync throws on invalid/expired tokens instead of
      // returning a falsy value, so translate that to a 401.
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Access tokens must not be usable as refresh tokens.
    if (!result || result.type !== 'refresh') {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const { password, ...user } = await this.userService.getById(result.id);

    const tokens = this.issueTokens(user.id);

    return {
      user,
      ...tokens,
    };
  }

  private issueTokens(userId: string) {
    const accessToken = this.jwt.sign(
      { id: userId, type: 'access' },
      {
        expiresIn: '1d',
      },
    );

    const refreshToken = this.jwt.sign(
      { id: userId, type: 'refresh' },
      {
        expiresIn: '7d',
      },
    );

    return { accessToken, refreshToken };
  }

  private async validate(dto: CreateAuthDto) {
    const user = await this.userService.getByEmail(dto.email);

    // Use the same error for unknown emails and wrong passwords so the
    // endpoint does not reveal which emails are registered.
    if (!user) {
      throw new UnauthorizedException(`Invalid email or password`);
    }

    const isValid = await verify(user.password, dto.password);

    if (!isValid) throw new UnauthorizedException('Invalid email or password');

    return user;
  }

  addRefreshTokenToResponse(res: Response, refreshToken: string) {
    const expiresIn = new Date();
    expiresIn.setDate(expiresIn.getDate() + this.EXPIRE_DAY_REFRESH_TOKEN);

    res.cookie(REFRESH_TOKEN_NAME, refreshToken, {
      httpOnly: true,
      domain: 'localhost',
      expires: expiresIn,
      secure: true,
      // lax if production
      sameSite: 'none',
    });
  }
}
