import { GUARDS_METADATA } from '@nestjs/common/constants';

import { AccessTokenGuard } from '../src/common/guards/access-token.guard';
import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';

describe('AuthController', () => {
  const authService = {
    register: jest.fn(),
    login: jest.fn(),
    refresh: jest.fn(),
    logout: jest.fn(),
    getCurrentUser: jest.fn(),
  } as unknown as AuthService;

  let controller: AuthController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new AuthController(authService);
  });

  it('wraps register response into { data }', async () => {
    (authService.register as jest.Mock).mockResolvedValue({ user: { id: '1' } });

    await expect(controller.register({ email: 'a@b.com', password: 'password123' })).resolves.toEqual({
      data: { user: { id: '1' } },
    });
  });

  it('wraps login response into { data }', async () => {
    (authService.login as jest.Mock).mockResolvedValue({ accessToken: 'token' });

    await expect(controller.login({ email: 'a@b.com', password: 'password123' })).resolves.toEqual({
      data: { accessToken: 'token' },
    });
  });

  it('protects logout and me endpoints with access guard', () => {
    const logoutGuards = Reflect.getMetadata(GUARDS_METADATA, AuthController.prototype.logout) as unknown[];
    const meGuards = Reflect.getMetadata(GUARDS_METADATA, AuthController.prototype.me) as unknown[];

    expect(logoutGuards).toContain(AccessTokenGuard);
    expect(meGuards).toContain(AccessTokenGuard);
  });
});
