import { Injectable } from '@nestjs/common';
import { User } from 'src/users/entities/user.entity';
import { TokenDto } from './dto/token.dto';
import { JwtService, JwtVerifyOptions } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import { UserLoggedDto } from 'src/users/dto/user-logged.dto';
import { ConfigService } from '@nestjs/config';
import { JWTConfig } from 'src/config/config';

@Injectable()
export class AuthService {
  private jwtVerifyOption: JwtVerifyOptions;

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    const jwtConfig = configService.get<JWTConfig>('jwt');
    this.jwtVerifyOption = {
      secret: jwtConfig?.secret,
      algorithms: [jwtConfig!.algorithm],
      audience: jwtConfig?.audience,
      issuer: jwtConfig?.issuer,
    };
  }

  async genToken(user: User): Promise<TokenDto> {
    const payload = {
      jwtid: randomUUID(),
      sub: user.id,
      email: user.email,
      name: user.name,
    };

    return {
      kind: 'Bearer',
      token: await this.jwtService.signAsync(payload),
    };
  }

  async verifyToken(token: string): Promise<UserLoggedDto> {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const raw = await this.jwtService.verifyAsync(token, this.jwtVerifyOption);
    const payload = raw as { sub: number; name: string; email: string };

    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email,
    };
  }
}
