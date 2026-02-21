import jwt from 'jsonwebtoken';

// Mock config before importing jwt utils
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

import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../utils/jwt';

describe('JWT Utilities', () => {
  const testUserId = '123e4567-e89b-12d3-a456-426614174000';

  describe('generateAccessToken', () => {
    it('should generate a valid JWT access token', () => {
      const token = generateAccessToken(testUserId);
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should include userId in the payload', () => {
      const token = generateAccessToken(testUserId);
      const decoded = jwt.decode(token) as { userId: string };
      expect(decoded.userId).toBe(testUserId);
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a valid JWT refresh token', () => {
      const token = generateRefreshToken(testUserId);
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3);
    });

    it('should include userId in the payload', () => {
      const token = generateRefreshToken(testUserId);
      const decoded = jwt.decode(token) as { userId: string };
      expect(decoded.userId).toBe(testUserId);
    });
  });

  describe('verifyAccessToken', () => {
    it('should verify a valid access token and return payload', () => {
      const token = generateAccessToken(testUserId);
      const payload = verifyAccessToken(token);
      expect(payload.userId).toBe(testUserId);
    });

    it('should throw for an invalid token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });

    it('should throw for a token signed with the wrong secret', () => {
      const token = jwt.sign({ userId: testUserId }, 'wrong-secret');
      expect(() => verifyAccessToken(token)).toThrow();
    });

    it('should throw for a refresh token used as access token', () => {
      const refreshToken = generateRefreshToken(testUserId);
      expect(() => verifyAccessToken(refreshToken)).toThrow();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify a valid refresh token and return payload', () => {
      const token = generateRefreshToken(testUserId);
      const payload = verifyRefreshToken(token);
      expect(payload.userId).toBe(testUserId);
    });

    it('should throw for an invalid token', () => {
      expect(() => verifyRefreshToken('invalid-token')).toThrow();
    });

    it('should throw for an access token used as refresh token', () => {
      const accessToken = generateAccessToken(testUserId);
      expect(() => verifyRefreshToken(accessToken)).toThrow();
    });
  });

  describe('token differentiation', () => {
    it('should generate different tokens for access and refresh', () => {
      const accessToken = generateAccessToken(testUserId);
      const refreshToken = generateRefreshToken(testUserId);
      expect(accessToken).not.toBe(refreshToken);
    });

    it('should generate different tokens for different users', () => {
      const token1 = generateAccessToken('user-1');
      const token2 = generateAccessToken('user-2');
      expect(token1).not.toBe(token2);
    });
  });
});
