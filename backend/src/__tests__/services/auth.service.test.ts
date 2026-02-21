import prismaMock from '../helpers/prismaMock';
import bcrypt from 'bcrypt';
import { testUsers } from '../helpers/fixtures';

jest.mock('../../config', () => ({
  config: {
    jwt: {
      accessSecret: 'test-access-secret',
      refreshSecret: 'test-refresh-secret',
      accessExpiry: '15m',
      refreshExpiry: '7d',
    },
  },
}));

import { AuthService } from '../../services/auth.service';

const authService = new AuthService();

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user and return tokens', async () => {
      const mockUser = {
        id: 'user-1',
        email: testUsers.poster.email,
        fullName: testUsers.poster.fullName,
        avatarUrl: null,
        bio: null,
        ratingAvg: 0,
        ratingCount: 0,
        createdAt: new Date(),
      };

      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prismaMock.user.create as jest.Mock).mockResolvedValue(mockUser);
      (prismaMock.refreshToken.create as jest.Mock).mockResolvedValue({});

      const result = await authService.register({
        email: testUsers.poster.email,
        password: testUsers.poster.password,
        fullName: testUsers.poster.fullName,
      });

      expect(result.user).toEqual(mockUser);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: testUsers.poster.email },
      });
      expect(prismaMock.user.create).toHaveBeenCalled();
      expect(prismaMock.refreshToken.create).toHaveBeenCalled();
    });

    it('should throw 409 if email already exists', async () => {
      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing-user',
        email: testUsers.poster.email,
      });

      await expect(
        authService.register({
          email: testUsers.poster.email,
          password: testUsers.poster.password,
          fullName: testUsers.poster.fullName,
        })
      ).rejects.toMatchObject({
        message: 'Email already registered',
        statusCode: 409,
      });
    });

    it('should hash the password with bcrypt', async () => {
      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue(null);
      (prismaMock.user.create as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: testUsers.poster.email,
        fullName: testUsers.poster.fullName,
      });
      (prismaMock.refreshToken.create as jest.Mock).mockResolvedValue({});

      await authService.register({
        email: testUsers.poster.email,
        password: testUsers.poster.password,
        fullName: testUsers.poster.fullName,
      });

      const createCall = (prismaMock.user.create as jest.Mock).mock.calls[0][0];
      const storedHash = createCall.data.passwordHash;
      const isValid = await bcrypt.compare(testUsers.poster.password, storedHash);
      expect(isValid).toBe(true);
    });
  });

  describe('login', () => {
    const hashedPassword = bcrypt.hashSync('TestPassword123!', 12);

    it('should login and return tokens for valid credentials', async () => {
      const mockUser = {
        id: 'user-1',
        email: testUsers.poster.email,
        passwordHash: hashedPassword,
        fullName: testUsers.poster.fullName,
        avatarUrl: null,
        bio: null,
        phone: null,
        ratingAvg: 0,
        ratingCount: 0,
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prismaMock.refreshToken.create as jest.Mock).mockResolvedValue({});

      const result = await authService.login({
        email: testUsers.poster.email,
        password: testUsers.poster.password,
      });

      expect(result.user).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      // Should not include password hash
      expect((result.user as any).passwordHash).toBeUndefined();
    });

    it('should throw 401 for non-existent email', async () => {
      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'nonexistent@test.com',
          password: 'password',
        })
      ).rejects.toMatchObject({
        message: 'Invalid email or password',
        statusCode: 401,
      });
    });

    it('should throw 401 for wrong password', async () => {
      (prismaMock.user.findUnique as jest.Mock).mockResolvedValue({
        id: 'user-1',
        email: testUsers.poster.email,
        passwordHash: hashedPassword,
      });

      await expect(
        authService.login({
          email: testUsers.poster.email,
          password: 'wrong-password',
        })
      ).rejects.toMatchObject({
        message: 'Invalid email or password',
        statusCode: 401,
      });
    });
  });

  describe('refresh', () => {
    it('should rotate refresh token and return new tokens', async () => {
      const mockStoredToken = {
        id: 'token-1',
        userId: 'user-1',
        token: 'stored-token',
        expiresAt: new Date(Date.now() + 86400000), // 1 day from now
      };

      (prismaMock.refreshToken.findUnique as jest.Mock).mockResolvedValue(mockStoredToken);
      (prismaMock.refreshToken.delete as jest.Mock).mockResolvedValue({});
      (prismaMock.refreshToken.create as jest.Mock).mockResolvedValue({});

      // We need to generate a real refresh token for verification to work
      const jwt = require('jsonwebtoken');
      const realToken = jwt.sign({ userId: 'user-1' }, 'test-refresh-secret', { expiresIn: '7d' });
      mockStoredToken.token = realToken;

      const result = await authService.refresh(realToken);

      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(prismaMock.refreshToken.delete).toHaveBeenCalledWith({
        where: { id: 'token-1' },
      });
      expect(prismaMock.refreshToken.create).toHaveBeenCalled();
    });

    it('should throw 401 for non-existent refresh token', async () => {
      (prismaMock.refreshToken.findUnique as jest.Mock).mockResolvedValue(null);

      await expect(authService.refresh('invalid-token')).rejects.toMatchObject({
        message: 'Invalid or expired refresh token',
        statusCode: 401,
      });
    });

    it('should throw 401 for expired refresh token', async () => {
      (prismaMock.refreshToken.findUnique as jest.Mock).mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        token: 'expired-token',
        expiresAt: new Date(Date.now() - 86400000), // 1 day ago
      });
      (prismaMock.refreshToken.delete as jest.Mock).mockResolvedValue({});

      await expect(authService.refresh('expired-token')).rejects.toMatchObject({
        statusCode: 401,
      });
    });
  });

  describe('logout', () => {
    it('should delete the refresh token', async () => {
      (prismaMock.refreshToken.deleteMany as jest.Mock).mockResolvedValue({ count: 1 });

      await authService.logout('some-token');

      expect(prismaMock.refreshToken.deleteMany).toHaveBeenCalledWith({
        where: { token: 'some-token' },
      });
    });
  });
});
