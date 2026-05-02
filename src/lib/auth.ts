import jwt from 'jsonwebtoken';

export const sessionCookieName = 'task-manager-session';
export const sessionMaxAgeSeconds = 60 * 60 * 24 * 7;

export function getJwtSecret() {
  return process.env.JWT_SECRET ?? 'dev-secret-change-me';
}

export function signSessionToken(userId: string) {
  return jwt.sign({}, getJwtSecret(), {
    subject: userId,
    expiresIn: sessionMaxAgeSeconds,
  });
}

export function verifySessionToken(token: string) {
  try {
    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: sessionMaxAgeSeconds,
  };
}
