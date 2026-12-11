import { PrismaClient, Role, Gender, AppointmentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Hospital Management System database...');

  // Clear existing data (order matters due to FKs)
  await prisma.billItem.deleteMany();
  await prisma.bill.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await bcrypt.hash('password123', 10);

  // 1. Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@hospital.com',
      password: hashedPassword,
      name: 'System Admin',
      role: Role.ADMIN,
      phone: '+92-300-0000001',
    },
  });

  // 2. Doctors
  const doctorUser1 = await prisma.user.create({
    data: {
      email: 'dr.ahmed@hospital.com',
      password: hashedPassword,
      name: 'Dr. Ahmed Khan',
      role: Role.DOCTOR,
      phone: '+92-300-1111111',
      doctorProfile: {
        create: {
          specialization: 'Cardiology',
          department: 'Cardiology',
          qualification: 'MBBS, FCPS (Cardiology)',
          experience: 12,
          consultationFee: 2000,
          availableDays: 'Mon,Tue,Wed,Thu,Fri',
          availableFrom: '09:00',
          availableTo: '14:00',
        },
      },
    },
    include: { doctorProfile: true },
  });

  const doctorUser2 = await prisma.user.create({
    data: {
      email: 'dr.sara@hospital.com',
      password: hashedPassword,
      name: 'Dr. Sara Ali',
      role: Role.DOCTOR,
      phone: '+92-300-2222222',
      doctorProfile: {
        create: {
          specialization: 'Pediatrics',
          department: 'Pediatrics',
          qualification: 'MBBS, MD (Pediatrics)',
          experience: 8,
          consultationFee: 1500,
          availableDays: 'Mon,Wed,Fri',
          availableFrom: '10:00',
          availableTo: '16:00',
        },
      },
    },
    include: { doctorProfile: true },
  });

  const doctorUser3 = await prisma.user.create({
    data: {
      email: 'dr.imran@hospital.com',
      password: hashedPassword,
      name: 'Dr. Imran Malik',
      role: Role.DOCTOR,
      phone: '+92-300-3333333',
      doctorProfile: {
        create: {
          specialization: 'Orthopedics',
          department: 'Orthopedics',
          qualification: 'MBBS, MS (Ortho)',
          experience: 15,
          consultationFee: 2500,
          availableDays: 'Tue,Thu,Sat',
          availableFrom: '09:00',
          availableTo: '13:00',
        },
      },
    },
    include: { doctorProfile: true },
  });

  // 3. Patients
  const patientUser1 = await prisma.user.create({
    data: {
      email: 'patient1@example.com',
      password: hashedPassword,
      name: 'Ali Raza',
      role: Role.PATIENT,
      phone: '+92-321-4444444',
      patientProfile: {
        create: {
          dateOfBirth: new Date('1990-05-15'),
          gender: Gender.MALE,
          bloodGroup: 'B+',
          address: 'Lahore, Pakistan',
          emergencyContact: '+92-321-5555555',
          medicalHistory: 'Hypertension',
        },
      },
    },
    include: { patientProfile: true },
  });

  const patientUser2 = await prisma.user.create({
    data: {
      email: 'patient2@example.com',
      password: hashedPassword,
      name: 'Fatima Zahra',
      role: Role.PATIENT,
      phone: '+92-321-6666666',
      patientProfile: {
        create: {
          dateOfBirth: new Date('1985-11-20'),
          gender: Gender.FEMALE,
          bloodGroup: 'O+',
          address: 'Karachi, Pakistan',
          emergencyContact: '+92-321-7777777',
          medicalHistory: 'Diabetes Type 2',
        },
      },
    },
    include: { patientProfile: true },
  });

  // 4. Receptionist
  await prisma.user.create({
    data: {
      email: 'reception@hospital.com',
      password: hashedPassword,
      name: 'Ayesha Reception',
      role: Role.RECEPTIONIST,
      phone: '+92-300-8888888',
    },
  });

  // 5. Medicines (products)
  const meds = await Promise.all([
    prisma.medicine.create({
      data: {
        name: 'Paracetamol 500mg',
        description: 'Pain reliever and fever reducer',
        category: 'Analgesic',
        price: 50,
        stock: 500,
        manufacturer: 'GSK',
        expiryDate: new Date('2027-12-31'),
      },
    }),
    prisma.medicine.create({
      data: {
        name: 'Amoxicillin 250mg',
        description: 'Antibiotic',
        category: 'Antibiotic',
        price: 120,
        stock: 300,
        manufacturer: 'Pfizer',
        expiryDate: new Date('2027-06-30'),
      },
    }),
    prisma.medicine.create({
      data: {
        name: 'Omeprazole 20mg',
        description: 'For acid reflux',
        category: 'Gastro',
        price: 80,
        stock: 200,
        manufacturer: 'Getz Pharma',
        expiryDate: new Date('2028-01-15'),
      },
    }),
    prisma.medicine.create({
      data: {
        name: 'Metformin 500mg',
        description: 'Diabetes medication',
        category: 'Antidiabetic',
        price: 60,
        stock: 400,
        manufacturer: 'Hilton Pharma',
        expiryDate: new Date('2027-09-30'),
      },
    }),
    prisma.medicine.create({
      data: {
        name: 'Amlodipine 5mg',
        description: 'Blood pressure medication',
        category: 'Cardiovascular',
        price: 90,
        stock: 250,
        manufacturer: 'Highnoon',
        expiryDate: new Date('2027-11-30'),
      },
    }),
  ]);

  // 6. Sample Appointments
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const appt1 = await prisma.appointment.create({
    data: {
      patientId: patientUser1.patientProfile!.id,
      doctorId: doctorUser1.doctorProfile!.id,
      userId: patientUser1.id,
      date: tomorrow,
      timeSlot: '10:00-10:30',
      reason: 'Chest pain and regular checkup',
      status: AppointmentStatus.CONFIRMED,
      notes: 'Patient has history of hypertension',
    },
  });

  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 2);
  dayAfter.setHours(11, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      patientId: patientUser2.patientProfile!.id,
      doctorId: doctorUser2.doctorProfile!.id,
      userId: patientUser2.id,
      date: dayAfter,
      timeSlot: '11:00-11:30',
      reason: 'Child vaccination follow-up',
      status: AppointmentStatus.PENDING,
    },
  });

  // 7. Sample Bill (like order)
  const bill = await prisma.bill.create({
    data: {
      patientId: patientUser1.patientProfile!.id,
      appointmentId: appt1.id,
      totalAmount: 2150,
      paidAmount: 0,
      status: 'UNPAID',
      items: {
        create: [
          {
            description: 'Consultation Fee - Cardiology',
            quantity: 1,
            unitPrice: 2000,
            total: 2000,
          },
          {
            medicineId: meds[0].id,
            description: 'Paracetamol 500mg',
            quantity: 1,
            unitPrice: 50,
            total: 50,
          },
          {
            medicineId: meds[4].id,
            description: 'Amlodipine 5mg',
            quantity: 1,
            unitPrice: 90,
            total: 90,
          },
        ],
      },
    },
  });

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Demo Accounts (password for all: password123)');
  console.log('─────────────────────────────────────────────');
  console.log('Admin:         admin@hospital.com');
  console.log('Doctor:        dr.ahmed@hospital.com');
  console.log('Doctor:        dr.sara@hospital.com');
  console.log('Patient:       patient1@example.com');
  console.log('Patient:       patient2@example.com');
  console.log('Receptionist:  reception@hospital.com');
  console.log('─────────────────────────────────────────────');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
