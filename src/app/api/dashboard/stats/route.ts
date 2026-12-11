import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { Role, AppointmentStatus } from '@prisma/client';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      totalMedicines,
      lowStockMedicines,
      unpaidBills,
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.appointment.count(),
      prisma.appointment.count({ where: { status: AppointmentStatus.PENDING } }),
      prisma.medicine.count(),
      prisma.medicine.count({ where: { stock: { lt: 50 } } }),
      prisma.bill.count({ where: { status: 'UNPAID' } }),
    ]);

    return NextResponse.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      pendingAppointments,
      totalMedicines,
      lowStockMedicines,
      unpaidBills,
      role: session.role,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
