import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { Role } from '@prisma/client';

export async function GET() {
  try {
    const medicines = await prisma.medicine.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(medicines);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch medicines' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || ![Role.ADMIN, Role.RECEPTIONIST].includes(session.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, category, price, stock, manufacturer, expiryDate } = body;

    if (!name || price === undefined) {
      return NextResponse.json({ error: 'Name and price required' }, { status: 400 });
    }

    const medicine = await prisma.medicine.create({
      data: {
        name,
        description,
        category,
        price: parseFloat(price),
        stock: stock ? parseInt(stock) : 0,
        manufacturer,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      },
    });

    return NextResponse.json(medicine, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create medicine' }, { status: 500 });
  }
}
