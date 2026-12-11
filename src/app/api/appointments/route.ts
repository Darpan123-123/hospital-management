import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { AppointmentStatus, Role } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let where: any = {};

    if (session.role === Role.PATIENT) {
      where.userId = session.id;
    } else if (session.role === Role.DOCTOR) {
      const doctor = await prisma.doctor.findFirst({ where: { userId: session.id } });
      if (doctor) where.doctorId = doctor.id;
    }
    // ADMIN / RECEPTIONIST see all

    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: { include: { user: { select: { name: true, email: true, phone: true } } } },
        doctor: { include: { user: { select: { name: true, email: true } } } },
      },
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { doctorId, date, timeSlot, reason, patientId } = body;

    if (!doctorId || !date || !timeSlot) {
      return NextResponse.json({ error: 'doctorId, date and timeSlot are required' }, { status: 400 });
    }

    let finalPatientId = patientId;

    // If patient is booking for themselves
    if (session.role === Role.PATIENT) {
      const patient = await prisma.patient.findUnique({ where: { userId: session.id } });
      if (!patient) return NextResponse.json({ error: 'Patient profile not found' }, { status: 404 });
      finalPatientId = patient.id;
    }

    if (!finalPatientId) {
      return NextResponse.json({ error: 'patientId required' }, { status: 400 });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: finalPatientId,
        doctorId,
        userId: session.role === Role.PATIENT ? session.id : undefined,
        date: new Date(date),
        timeSlot,
        reason,
        status: AppointmentStatus.PENDING,
      },
      include: {
        patient: { include: { user: true } },
        doctor: { include: { user: true } },
      },
    });

    // Auto-create a bill for the consultation (like order processing)
    const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    if (doctor) {
      await prisma.bill.create({
        data: {
          patientId: finalPatientId,
          appointmentId: appointment.id,
          totalAmount: doctor.consultationFee,
          paidAmount: 0,
          status: 'UNPAID',
          items: {
            create: {
              description: `Consultation Fee - ${doctor.specialization}`,
              quantity: 1,
              unitPrice: doctor.consultationFee,
              total: doctor.consultationFee,
            },
          },
        },
      });
    }

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}
