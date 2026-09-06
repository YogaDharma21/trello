import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { User } from 'src/users/entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let jwtService: { signAsync: jest.Mock; verifyAsync: jest.Mock };
  let configService: { get: jest.Mock };

  beforeEach(async () => {
    jwtService = {
      signAsync: jest.fn(),
      verifyAsync: jest.fn(),
    };

    configService = {
      get: jest.fn().mockReturnValue({
        secret: 'test-secret',
        algorithm: 'HS256',
        audience: 'test-audience',
        issuer: 'test-issuer',
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('genToken', () => {
    it('should return a TokenDto with Bearer kind and signed token', async () => {
      const mockUser = { id: 1, name: 'John', email: 'john@test.com' } as User;
      jwtService.signAsync.mockResolvedValue('signed-jwt-token');

      const result = await service.genToken(mockUser);

      expect(result.kind).toBe('Bearer');
      expect(result.token).toBe('signed-jwt-token');
      expect(jwtService.signAsync).toHaveBeenCalledTimes(1);

      const calls = jwtService.signAsync.mock.calls as Array<
        [Record<string, unknown>]
      >;
      const payload = calls[0][0];
      expect(payload.sub).toBe(1);
      expect(payload.email).toBe('john@test.com');
      expect(payload.name).toBe('John');
      expect(payload.jwtid).toBeDefined();
    });
  });

  describe('verifyToken', () => {
    it('should return UserLoggedDto for a valid token', async () => {
      const mockPayload = { sub: 1, name: 'John', email: 'john@test.com' };
      jwtService.verifyAsync.mockResolvedValue(mockPayload);

      const result = await service.verifyToken('valid-token');

      expect(result).toEqual({
        id: 1,
        name: 'John',
        email: 'john@test.com',
      });
      expect(jwtService.verifyAsync).toHaveBeenCalledWith('valid-token', {
        secret: 'test-secret',
        algorithms: ['HS256'],
        audience: 'test-audience',
        issuer: 'test-issuer',
      });
    });

    it('should throw when token is invalid', async () => {
      jwtService.verifyAsync.mockRejectedValue(new Error('jwt malformed'));

      await expect(service.verifyToken('bad-token')).rejects.toThrow(
        'jwt malformed',
      );
    });
  });
});
