import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from './prisma';
import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'hospital-management-super-secret-key-change-in-production-2024'
);

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

export async function createToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      id: payload.id as string,
      email: payload.email as string,
      name: payload.name as string,
      role: payload.role as Role,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth(roles?: Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  if (roles && !roles.includes(session.role)) {
    throw new Error('Forbidden');
  }
  return session;
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;
  const valid = await verifyPassword(password, user.password);
  if (!valid) return null;
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  } as SessionUser;
}

export async function registerUser(data: {
  email: string;
  password: string;
  name: string;
  role?: Role;
  phone?: string;
  gender?: string;
  bloodGroup?: string;
  medicalHistory?: string;
  dateOfBirth?: string;
  address?: string;
  emergencyContact?: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new Error('Email already registered');
  }
  const hashed = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashed,
      name: data.name,
      role: data.role || Role.PATIENT,
      phone: data.phone,
      ...(data.role === Role.PATIENT || !data.role
        ? {
            patientProfile: {
              create: {
                gender: data.gender || null,
                bloodGroup: data.bloodGroup || null,
                medicalHistory: data.medicalHistory || null,
                dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
                address: data.address || null,
                emergencyContact: data.emergencyContact || null,
              },
            },
          }
        : {}),
    },
  });
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  } as SessionUser;
}
