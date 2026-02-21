import jwt, { SignOptions } from 'jsonwebtoken';
import { config } from '../config';

export const generateAccessToken = (userId: string): string => {
  const options: SignOptions = { expiresIn: config.jwt.accessExpiry as string & SignOptions['expiresIn'] };
  return jwt.sign({ userId }, config.jwt.accessSecret, options);
};

export const generateRefreshToken = (userId: string): string => {
  const options: SignOptions = { expiresIn: config.jwt.refreshExpiry as string & SignOptions['expiresIn'] };
  return jwt.sign({ userId }, config.jwt.refreshSecret, options);
};

export const verifyAccessToken = (token: string): { userId: string } => {
  return jwt.verify(token, config.jwt.accessSecret) as { userId: string };
};

export const verifyRefreshToken = (token: string): { userId: string } => {
  return jwt.verify(token, config.jwt.refreshSecret) as { userId: string };
};
