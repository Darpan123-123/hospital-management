import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const doctors = await prisma.doctor.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { specialization: 'asc' },
    });
    return NextResponse.json(doctors);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only admin can add doctors' }, { status: 403 });
    }

    const body = await req.json();
    const {
      email,
      password,
      name,
      phone,
      specialization,
      department,
      qualification,
      experience,
      consultationFee,
      availableDays,
      availableFrom,
      availableTo,
    } = body;

    if (!email || !password || !name || !specialization) {
      return NextResponse.json({ error: 'Required fields missing' }, { status: 400 });
    }

    const bcrypt = await import('bcryptjs');
    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        name,
        phone,
        role: 'DOCTOR',
        doctorProfile: {
          create: {
            specialization,
            department,
            qualification,
            experience: experience ? parseInt(experience) : null,
            consultationFee: consultationFee ? parseFloat(consultationFee) : 500,
            availableDays: availableDays || null,
            availableFrom: availableFrom || null,
            availableTo: availableTo || null,
          },
        },
      },
      include: { doctorProfile: true },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    console.error(error);
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 });
  }
}
