import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { SKIP_AUTH_GUARD } from 'src/core/decorators/skipAuth.decorator';
import { AuthRequest } from 'src/core/request/auth';

describe('AuthGuard', () => {
  let guard: AuthGuard;
  let authService: { verifyToken: jest.Mock };
  let reflector: { getAllAndOverride: jest.Mock };

  beforeEach(() => {
    authService = { verifyToken: jest.fn() };
    reflector = { getAllAndOverride: jest.fn() };
    guard = new AuthGuard(
      authService as unknown as AuthService,
      reflector as unknown as Reflector,
    );
  });

  function mockContext(
    headers: Record<string, string | undefined> = {},
  ): ExecutionContext {
    const request = { headers } as unknown as AuthRequest;

    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as unknown as ExecutionContext;
  }

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should skip auth when @SkipAuth() metadata is set on handler', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const ctx = mockContext();

    const result = await guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(authService.verifyToken).not.toHaveBeenCalled();
    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(SKIP_AUTH_GUARD, [
      expect.anything(),
      expect.anything(),
    ]);
  });

  it('should skip auth when @SkipAuth() metadata is set on class', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    const ctx = mockContext();

    const result = await guard.canActivate(ctx);

    expect(result).toBe(true);
  });

  it('should throw UnauthorizedException when Authorization header is missing', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const ctx = mockContext({});

    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });

  it('should throw UnauthorizedException when kind is not Bearer', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const ctx = mockContext({ authorization: 'Basic abc123' });

    await expect(guard.canActivate(ctx)).rejects.toThrow(
      'Unexpected token kind',
    );
  });

  it('should throw UnauthorizedException when token is missing after Bearer', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const ctx = mockContext({ authorization: 'Bearer ' });

    await expect(guard.canActivate(ctx)).rejects.toThrow('Missing token');
  });

  it('should throw UnauthorizedException when token verification fails', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    authService.verifyToken.mockRejectedValue(new Error('jwt malformed'));
    const ctx = mockContext({ authorization: 'Bearer invalid-token' });

    await expect(guard.canActivate(ctx)).rejects.toThrow('Invalid token');
  });

  it('should return true and attach user when token is valid', async () => {
    reflector.getAllAndOverride.mockReturnValue(false);
    const mockUser = { id: 1, name: 'Test', email: 'test@test.com' };
    authService.verifyToken.mockResolvedValue(mockUser);

    const request = {
      headers: { authorization: 'Bearer valid-token' },
    } as unknown as AuthRequest;
    const ctx = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as unknown as ExecutionContext;

    const result = await guard.canActivate(ctx);

    expect(result).toBe(true);
    expect(authService.verifyToken).toHaveBeenCalledWith('valid-token');
    expect(request.authenticatedUser).toEqual(mockUser);
  });
});
