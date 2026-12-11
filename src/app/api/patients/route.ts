import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { Role } from '@prisma/client';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (session.role === Role.PATIENT) {
      const patient = await prisma.patient.findUnique({
        where: { userId: session.id },
        include: { user: { select: { name: true, email: true, phone: true } } },
      });
      return NextResponse.json(patient ? [patient] : []);
    }

    // Admin / Receptionist / Doctor can see all
    const patients = await prisma.patient.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(patients);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch patients' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || ![Role.ADMIN, Role.RECEPTIONIST].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { email, password, name, phone, dateOfBirth, gender, bloodGroup, address, emergencyContact, medicalHistory } = body;

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Name, email, password required' }, { status: 400 });
    }

    const bcrypt = await import('bcryptjs');
    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        name,
        phone,
        role: Role.PATIENT,
        patientProfile: {
          create: {
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender,
            bloodGroup,
            address,
            emergencyContact,
            medicalHistory,
          },
        },
      },
      include: { patientProfile: true },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create patient' }, { status: 500 });
  }
}
