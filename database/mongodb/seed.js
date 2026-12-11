/**
 * Seeds the default admin (from backend/.env) and sample leads.
 * Run from backend/:  npm run seed
 *
 * WARNING: deletes all existing leads before inserting the samples. Development only.
 */
const path = require('path');
const { createRequire } = require('module');

// Resolve packages from backend/node_modules, since this file lives outside backend/.
const backendRequire = createRequire(path.join(__dirname, '../../backend/package.json'));
const bcrypt = backendRequire('bcryptjs');

const env = require('../../backend/src/config/env');
const { connectDB, disconnectDB } = require('../../backend/src/config/db');
const { Lead, Admin } = require('../../backend/src/config/models');

const SALT_ROUNDS = 10;
const daysAgo = (days, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 60 * 60 * 1000);

const sampleLeads = [
  {
    name: 'Arjun Mehta', email: 'arjun@studio.io', phone: '+91 98200 11223', company: 'Studio IO',
    source: 'Website', status: 'new', createdAt: daysAgo(0, 2),
    message: 'Looking for a React developer to build our product landing page.',
    notes: [],
  },
  {
    name: 'Sneha Kapoor', email: 'sneha@bloomhealth.in', company: 'Bloom Health',
    source: 'Social', status: 'new', createdAt: daysAgo(1),
    message: 'Saw your work on LinkedIn. We need a patient appointment booking portal.',
    notes: [{ content: 'Lead captured via LinkedIn post.', createdAt: daysAgo(1) }],
  },
  {
    name: 'Rahul Verma', email: 'rahul.verma@gmail.com',
    source: 'Other', status: 'new', createdAt: daysAgo(2),
    message: 'Quick question about pricing for a small business website.',
    notes: [],
  },
  {
    name: 'Priya Nair', email: 'priya@ventures.in', phone: '+91 99000 45678', company: 'Nair Ventures',
    source: 'Referral', status: 'contacted', createdAt: daysAgo(3),
    message: 'Referred by Karan. Need an internal dashboard for portfolio tracking.',
    notes: [
      { content: 'Sent intro email & calendar link.', createdAt: daysAgo(2, 20) },
      { content: 'Discovery call scheduled for Thursday 11 AM.', createdAt: daysAgo(2, 4) },
    ],
  },
  {
    name: 'Ananya Iyer', email: 'ananya@pixelforge.co', company: 'PixelForge',
    source: 'Website', status: 'contacted', createdAt: daysAgo(4),
    message: 'Need help migrating our marketing site to a headless CMS.',
    notes: [{ content: 'Called client, sent pricing deck.', createdAt: daysAgo(3) }],
  },
  {
    name: 'Karan Malhotra', email: 'karan@urbaneats.in', company: 'Urban Eats',
    source: 'Social', status: 'contacted', createdAt: daysAgo(5),
    message: 'Looking for an online ordering system across 3 restaurant locations.',
    notes: [],
  },
  {
    name: 'Vikram Rao', email: 'vikram@buildco.com', phone: '+91 98450 77889', company: 'BuildCo',
    source: 'Social', status: 'converted', createdAt: daysAgo(8),
    message: 'Need a client portal for construction project updates.',
    notes: [
      { content: 'Demo went well, proposal sent.', createdAt: daysAgo(6) },
      { content: 'Contract signed. Kickoff next Monday.', createdAt: daysAgo(4) },
    ],
  },
  {
    name: 'Meera Joshi', email: 'meera@learnloop.edu', company: 'LearnLoop',
    source: 'Referral', status: 'converted', createdAt: daysAgo(12),
    message: 'Want to add a student progress dashboard to our LMS.',
    notes: [{ content: 'Converted after second call. Invoice sent.', createdAt: daysAgo(9) }],
  },
  {
    name: 'Daniel Fernandes', email: 'daniel@coastaltravel.com', company: 'Coastal Travel',
    source: 'Website', status: 'lost', createdAt: daysAgo(15),
    message: 'Need a booking widget for our travel site.',
    notes: [{ content: 'Went with a cheaper agency. Revisit in Q2.', createdAt: daysAgo(10) }],
  },
];

async function seed() {
  if (env.nodeEnv === 'production') {
    throw new Error('Refusing to seed in production (it deletes all leads).');
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env');
  }

  await connectDB();

  // Upsert so re-running the seed also updates the admin's password from .env.
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, SALT_ROUNDS);
  const admin = await Admin.findOneAndUpdate(
    { email: ADMIN_EMAIL.trim().toLowerCase() },
    { passwordHash },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
  );
  console.log(`✔ Admin ready: ${admin.email}`);

  await Lead.deleteMany({});
  const leads = await Lead.insertMany(sampleLeads);

  const byStatus = leads.reduce((acc, l) => ({ ...acc, [l.status]: (acc[l.status] || 0) + 1 }), {});
  console.log(`✔ Inserted ${leads.length} leads:`, byStatus);
}

seed()
  .catch((err) => {
    console.error('✖ Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);