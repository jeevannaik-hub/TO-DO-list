import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { connectDB, disconnectDB } from '../config/db.js';
import User from '../models/User.js';
import Task from '../models/Task.js';

const buildSampleTasks = (userId) => {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return [
    {
      title: 'Finalize Q3 project roadmap',
      description: 'Review sprint milestones with engineering leads and confirm release dates.',
      status: 'In-Progress',
      dueDate: new Date(now + 2 * day),
      user: userId
    },
    {
      title: 'Prepare database backup checklist',
      description: 'Verify automated snapshots and document restore steps for production.',
      status: 'Pending',
      dueDate: new Date(now + 4 * day),
      user: userId
    },
    {
      title: 'Audit API authentication middleware',
      description: 'Ensure JWT expiry and invalid token responses return consistent JSON.',
      status: 'Completed',
      dueDate: new Date(now - 1 * day),
      user: userId
    },
    {
      title: 'Design onboarding email templates',
      description: 'Draft welcome and password reset templates with responsive layouts.',
      status: 'Pending',
      dueDate: new Date(now + 6 * day),
      user: userId
    },
    {
      title: 'Refactor task pagination component',
      description: 'Add disabled boundary states and keyboard-friendly page buttons.',
      status: 'Completed',
      dueDate: new Date(now - 2 * day),
      user: userId
    },
    {
      title: 'Configure CI workflow for server tests',
      description: 'Run linting and API endpoint integration checks on pull requests.',
      status: 'In-Progress',
      dueDate: new Date(now + 3 * day),
      user: userId
    },
    {
      title: 'Update dependencies and security patches',
      description: 'Check npm audit output and upgrade minor package releases.',
      status: 'Pending',
      dueDate: new Date(now + 7 * day),
      user: userId
    },
    {
      title: 'Write API usage documentation',
      description: 'Document request payloads, query filters, and error responses.',
      status: 'Completed',
      dueDate: new Date(now - 3 * day),
      user: userId
    },
    {
      title: 'Optimize task list queries with indexes',
      description: 'Confirm Mongoose user index speeds up filtered task lookups.',
      status: 'In-Progress',
      dueDate: new Date(now + 1 * day),
      user: userId
    },
    {
      title: 'Conduct accessibility review on dashboard',
      description: 'Verify form labels, color contrast, and focus indicators.',
      status: 'Pending',
      dueDate: new Date(now + 5 * day),
      user: userId
    }
  ];
};

export const seedSampleData = async () => {
  const demoEmail = 'demo@example.com';
  const secondaryEmail = 'alex@example.com';

  await User.deleteMany({ email: { $in: [demoEmail, secondaryEmail] } });

  const demoUser = await User.create({
    name: 'Demo User',
    email: demoEmail,
    password: 'Password123!'
  });

  const secondaryUser = await User.create({
    name: 'Alex Rivera',
    email: secondaryEmail,
    password: 'Password123!'
  });

  await Task.deleteMany({ user: { $in: [demoUser._id, secondaryUser._id] } });

  const demoTasks = buildSampleTasks(demoUser._id);
  const secondaryTasks = [
    {
      title: 'Review pull requests',
      description: 'Inspect frontend form validation changes.',
      status: 'Pending',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      user: secondaryUser._id
    },
    {
      title: 'Deploy staging build',
      description: 'Verify environment variables before promoting release.',
      status: 'Completed',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      user: secondaryUser._id
    }
  ];

  await Task.insertMany([...demoTasks, ...secondaryTasks]);

  return {
    users: [
      { email: demoEmail, password: 'Password123!', tasks: demoTasks.length },
      { email: secondaryEmail, password: 'Password123!', tasks: secondaryTasks.length }
    ]
  };
};

const runSeed = async () => {
  try {
    await connectDB();
    const summary = await seedSampleData();
    console.log('Seed completed successfully:', JSON.stringify(summary));
    await disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    await disconnectDB();
    process.exit(1);
  }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runSeed();
}
