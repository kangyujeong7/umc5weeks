// src/auth/config/refresh.config.ts
import { registerAs } from '@nestjs/config';
import type { JwtSignOptions } from '@nestjs/jwt';
import type { SignOptions } from 'jsonwebtoken';

export default registerAs(
  'refresh-jwt',
  (): JwtSignOptions => ({
    // secret이 비어 있으면 런타임에서 터지니 기본값 주거나 .env 꼭 설정!
    secret: process.env.REFRESH_JWT_SECRET ?? 'replace-me',
    // ⬇︎ string | number 로 타입을 확정 (기본값 7d)
    expiresIn: (process.env.REFRESH_JWT_EXPIRES_IN ?? '7d') as SignOptions['expiresIn'],
  }),
);
