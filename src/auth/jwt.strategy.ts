import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../user/user.service';

@Injectable()
export class JWTStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Expired access tokens must be rejected; previously this was
      // `ignoreExpiration: true`, so access tokens never expired.
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate({ id, type }: { id: string; type?: string }) {
    // Refresh tokens are only for the refresh endpoint and must not be
    // accepted as bearer access tokens.
    if (type !== 'access') {
      throw new UnauthorizedException('Invalid access token');
    }

    const { password, ...user } = await this.userService.getById(id);
    return user;
  }
}
