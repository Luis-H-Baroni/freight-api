import jwt from 'jsonwebtoken';
import { config } from './env';

export const jwtConfig = {
  secret: config.jwt.secret,
  signToken: (payload: any, expiresIn: string = config.jwt.expiresIn): string => {
    return jwt.sign(payload, jwtConfig.secret, { expiresIn } as any);
  },
  verifyToken: (token: string): any => {
    return jwt.verify(token, jwtConfig.secret);
  },
};
