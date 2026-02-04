import jwt from 'jsonwebtoken';
import { config } from './env';
import { JwtPayload } from '../types';

export const jwtConfig = {
  secret: config.jwt.secret,
  signToken: (payload: JwtPayload, expiresIn?: string): string => {
    const options: jwt.SignOptions = {};
    if (expiresIn || config.jwt.expiresIn) {
      options.expiresIn = (expiresIn || config.jwt.expiresIn) as any;
    }
    return jwt.sign(payload, config.jwt.secret as any, options);
  },
  verifyToken: (token: string): JwtPayload => {
    return jwt.verify(token, config.jwt.secret as any) as JwtPayload;
  },
};
