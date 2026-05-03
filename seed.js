/**
 * TutorLink Demo Data Seeder
 * ─────────────────────────
 * Populates the database with realistic FYP demo data:
 *   - 8 Tutors across different subjects
 *   - 5 Students with varied search histories
 *   - Reviews (1-5 star ratings)
 *   - Bookings (so recommendation signals exist)
 *
 * Run: node seed.js
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ─── Demo Tutors ─────────────────────────────────────────────────────────────
const TUTORS = [
  {
    name: 'Dr. Ahmed Khan',
    email: 'ahmed.khan@demo.com',
    bio: 'Experienced Mathematics and Physics tutor with 10 years of university teaching. Specialises in calculus, algebra, and mechanics.',
    subjects: 'Mathematics, Physics, Calculus, Algebra',
    hourlyRate: 45,
    experienceYears: 10,
    location: 'Lahore',
  },
  {
    name: 'Sarah Johnson',
    email: 'sarah.j@demo.com',
    bio: 'Passionate English Literature and Creative Writing coach. Helped 100+ students improve their essay writing and grammar skills.',
    subjects: 'English, Literature, Writing, Grammar, Essay',
    hourlyRate: 35,
    experienceYears: 6,
    location: 'Karachi',
  },
  {
    name: 'Usman Malik',
    email: 'usman.m@demo.com',
    bio: 'Full-stack developer and programming tutor. Teach Python, JavaScript, React, and web development from beginner to advanced.',
    subjects: 'Programming, Python, JavaScript, React, Web Development',
    hourlyRate: 60,
    experienceYears: 5,
    location: 'Islamabad',
  },
  {
    name: 'Fatima Siddiqui',
    email: 'fatima.s@demo.com',
    bio: 'Chemistry and Biology specialist. BSc Chemistry from LUMS. I make science easy and fun for A-level students.',
    subjects: 'Chemistry, Biology, Science, A-Level',
    hourlyRate: 40,
    experienceYears: 4,
    location: 'Lahore',
  },
  {
    name: 'Prof. Zafar Iqbal',
    email: 'zafar.i@demo.com',
    bio: 'Economics and Business tutor with 15 years experience. Former banker. Expert in accounting, finance, and microeconomics.',
    subjects: 'Economics, Accounting, Finance, Business, Commerce',
    hourlyRate: 55,
    experienceYears: 15,
    location: 'Karachi',
  },
  {
    name: 'Maria Gonzalez',
    email: 'maria.g@demo.com',
    bio: 'Spanish and French language tutor. Native Spanish speaker. Conversational and academic language coaching.',
    subjects: 'Spanish, French, Languages, Urdu',
    hourlyRate: 30,
    experienceYears: 7,
    location: 'Islamabad',
  },
  {
    name: 'Ali Hassan',
    email: 'ali.h@demo.com',
    bio: 'Computer Science graduate teaching Data Structures, Algorithms, and Java. Strong focus on exam preparation.',
    subjects: 'Programming, Java, Data Structures, Algorithms, Computer Science',
    hourlyRate: 50,
    experienceYears: 3,
    location: 'Lahore',
  },
  {
    name: 'Nadia Rahman',
    email: 'nadia.r@demo.com',
    bio: 'Statistics and Mathematics tutor. PhD student at FAST. Specialises in statistics, probability, and data analysis.',
    subjects: 'Mathematics, Statistics, Probability, Data Analysis',
    hourlyRate: 38,
    experienceYears: 4,
    location: 'Karachi',
  },
];

// ─── Demo Students ────────────────────────────────────────────────────────────
const STUDENTS = [
  {
    name: 'Bilal Chaudhry',
    email: 'bilal.c@demo.com',
    searches: [
      { query: 'python programming beginner', filters: { subject: 'programming', maxPrice: 70 } },
      { query: 'javascript web development', filters: { subject: 'programming', maxPrice: 65 } },
      { query: 'react tutorial for beginners', filters: {} },
    ],
  },
  {
    name: 'Ayesha Tariq',
    email: 'ayesha.t@demo.com',
    searches: [
      { query: 'mathematics calculus help', filters: { subject: 'math', maxPrice: 50 } },
      { query: 'algebra and geometry tutor', filters: { maxPrice: 50 } },
      { query: 'physics mechanics experienced', filters: { subject: 'physics' } },
    ],
  },
  {
    name: 'Omar Farooq',
    email: 'omar.f@demo.com',
    searches: [
      { query: 'english literature essay writing', filters: { subject: 'english' } },
      { query: 'grammar and vocabulary improvement', filters: {} },
      { query: 'affordable english tutor', filters: { maxPrice: 40 } },
    ],
  },
  {
    name: 'Zara Hussain',
    email: 'zara.h@demo.com',
    searches: [
      { query: 'chemistry biology a level', filters: { subject: 'science', maxPrice: 50 } },
      { query: 'biology tutor lahore', filters: { location: 'Lahore' } },
      { query: 'science tutor online affordable', filters: { maxPrice: 45, mode: 'Online' } },
    ],
  },
  {
    name: 'Hassan Raza',
    email: 'hassan.r@demo.com',
    searches: [
      { query: 'economics and accounting business', filters: { subject: 'economics' } },
      { query: 'finance tutor experienced professional', filters: {} },
      { query: 'commerce tutor karachi', filters: { location: 'Karachi' } },
    ],
  },
];

// ─── Seed function ────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱 Starting TutorLink demo data seed...\n');
  const pw = await bcrypt.hash('Demo@12345', 10);

  // ── 1. Create Tutors ──────────────────────────────────────────────────────
  console.log('👨‍🏫 Creating tutors...');
  const tutorProfiles = [];

  for (const t of TUTORS) {
    const existing = await prisma.user.findUnique({ where: { email: t.email } });
    if (existing) {
      console.log(`   ↳ Skipping ${t.name} (already exists)`);
      const profile = await prisma.tutorProfile.findUnique({ where: { userId: existing.id } });
      if (profile) tutorProfiles.push(profile);
      continue;
    }

    const user = await prisma.user.create({
      data: {
        name: t.name,
        email: t.email,
        passwordHash: pw,
        role: 'TUTOR',
        profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.name)}&backgroundColor=3b82f6,8b5cf6,06b6d4&backgroundType=gradientLinear&fontSize=40`,
      },
    });

    const profile = await prisma.tutorProfile.create({
      data: {
        userId: user.id,
        bio: t.bio,
        subjects: t.subjects,
        hourlyRate: t.hourlyRate,
        experienceYears: t.experienceYears,
        location: t.location,
        isActive: true,
      },
    });

    tutorProfiles.push(profile);
    console.log(`   ✅ ${t.name}`);
  }

  // ── 2. Create Students ────────────────────────────────────────────────────
  console.log('\n👨‍🎓 Creating students with search histories...');
  const studentUsers = [];

  for (const s of STUDENTS) {
    const existing = await prisma.user.findUnique({ where: { email: s.email } });
    let studentUser = existing;

    if (!existing) {
      studentUser = await prisma.user.create({
        data: {
          name: s.name,
          email: s.email,
          passwordHash: pw,
          role: 'STUDENT',
        },
      });
      console.log(`   ✅ ${s.name}`);
    } else {
      console.log(`   ↳ Skipping ${s.name} (already exists)`);
    }

    studentUsers.push(studentUser);

    // Add search history
    for (const sh of s.searches) {
      await prisma.searchHistory.create({
        data: {
          userId: studentUser.id,
          query: sh.query,
          filters: JSON.stringify(sh.filters),
          timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  // ── 3. Create Bookings ────────────────────────────────────────────────────
  console.log('\n📅 Creating bookings...');
  const bookingPairs = [
    [0, 2], // Bilal → Usman (programming)
    [1, 0], // Ayesha → Ahmed (math/physics)
    [1, 7], // Ayesha → Nadia (stats/math)
    [2, 1], // Omar → Sarah (english)
    [3, 3], // Zara → Fatima (chemistry/bio)
    [4, 4], // Hassan → Zafar (economics)
  ];

  for (const [sIdx, tIdx] of bookingPairs) {
    if (!studentUsers[sIdx] || !tutorProfiles[tIdx]) continue;
    const start = new Date(Date.now() + (Math.floor(Math.random() * 14) + 1) * 24 * 60 * 60 * 1000);
    const end   = new Date(start.getTime() + 60 * 60 * 1000);
    await prisma.booking.create({
      data: {
        studentId: studentUsers[sIdx].id,
        tutorProfileId: tutorProfiles[tIdx].id,
        scheduledStart: start,
        scheduledEnd: end,
        status: 'CONFIRMED',
        notes: 'Demo booking for FYP presentation',
      },
    });
    console.log(`   ✅ ${STUDENTS[sIdx].name} → ${TUTORS[tIdx].name}`);
  }

  // ── 4. Create Reviews ─────────────────────────────────────────────────────
  console.log('\n⭐ Creating reviews...');
  const reviewData = [
    // [studentIdx, tutorIdx, rating, comment]
    [0, 2, 5, 'Usman is an amazing programming tutor! He explained React hooks so clearly. Highly recommend!'],
    [0, 6, 4, 'Ali explains Java concepts well. Practice problems were very helpful.'],
    [1, 0, 5, 'Dr. Ahmed made calculus so easy. Best math tutor I have ever had!'],
    [1, 7, 4, 'Nadia is patient and thorough with statistics. Really helped me understand probability.'],
    [2, 1, 5, 'Sarah helped me improve my essay writing tremendously. Got an A in my English exam!'],
    [3, 3, 5, 'Fatima explains chemistry reactions step by step. Super helpful for A-levels!'],
    [3, 3, 4, 'Very knowledgeable and patient. Would definitely book again.'],
    [4, 4, 5, 'Prof. Zafar has real-world finance experience. His explanations are practical and clear.'],
    [4, 4, 5, 'Best economics tutor in Karachi. Helped me ace my board exams.'],
    [1, 0, 4, 'Very helpful with physics mechanics. Sessions are well-structured.'],
  ];

  for (const [sIdx, tIdx, rating, comment] of reviewData) {
    if (!studentUsers[sIdx] || !tutorProfiles[tIdx]) continue;
    await prisma.review.create({
      data: {
        studentId: studentUsers[sIdx].id,
        tutorProfileId: tutorProfiles[tIdx].id,
        rating,
        comment,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`   ✅ ${STUDENTS[sIdx].name} → ${TUTORS[tIdx].name} (${rating}★)`);
  }

  // ── 5. Create Profile Views ───────────────────────────────────────────────
  console.log('\n👁️  Creating profile views...');
  const viewPairs = [
    [0, 2], [0, 6], [0, 2], // Bilal viewed programming tutors
    [1, 0], [1, 7], [1, 0], // Ayesha viewed math tutors
    [2, 1], [2, 1],          // Omar viewed English tutor
    [3, 3], [3, 0],          // Zara viewed science tutors
    [4, 4], [4, 5],          // Hassan viewed economics tutors
  ];

  for (const [sIdx, tIdx] of viewPairs) {
    if (!studentUsers[sIdx] || !tutorProfiles[tIdx]) continue;
    await prisma.profileView.create({
      data: {
        studentId: studentUsers[sIdx].id,
        tutorProfileId: tutorProfiles[tIdx].id,
        viewedAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
      },
    });
  }
  console.log(`   ✅ ${viewPairs.length} profile views created`);

  console.log('\n🎉 Seeding complete!\n');
  console.log('📋 Demo Credentials (all use password: Demo@12345)');
  console.log('─'.repeat(50));
  console.log('Students:');
  STUDENTS.forEach((s) => console.log(`  ${s.email}`));
  console.log('Tutors:');
  TUTORS.forEach((t) => console.log(`  ${t.email}`));
}

seed()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
