const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');

const seedData = async () => {
  try {
    const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/project_management';
    await mongoose.connect(dbUri);
    console.log('Connected to MongoDB for seeding...');

    // Clear DB
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    console.log('Database cleared.');

    // Create Users
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'Admin'
    });

    const manager = await User.create({
      name: 'Project Manager',
      email: 'manager@example.com',
      password: hashedPassword,
      role: 'Project Manager'
    });

    const member1 = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: hashedPassword,
      role: 'Member'
    });

    const member2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: hashedPassword,
      role: 'Member'
    });

    console.log('Users created successfully.');

    // Create Projects
    const project1 = await Project.create({
      title: 'E-Commerce Website Redesign',
      description: 'Revamping the core online shopping experience with modern React components and simplified checkout flows.',
      status: 'In Progress',
      priority: 'High',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      createdBy: manager._id
    });

    const project2 = await Project.create({
      title: 'Mobile App Development',
      description: 'Creating a companion cross-platform mobile application for Android and iOS devices using React Native.',
      status: 'Not Started',
      priority: 'Medium',
      startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      createdBy: admin._id
    });

    const project3 = await Project.create({
      title: 'Security Auditing & Compliance',
      description: 'Reviewing API endpoints, setting up security headers, performing penetration testing, and obtaining ISO certification.',
      status: 'Completed',
      priority: 'High',
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      createdBy: admin._id
    });

    console.log('Projects created successfully.');

    // Create Tasks for Project 1
    await Task.create([
      {
        title: 'Design Checkout Prototype',
        description: 'Create high fidelity wireframes for the new single-page checkout design and review with stakeholders.',
        status: 'Completed',
        priority: 'High',
        deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        assignedTo: member1._id,
        projectId: project1._id
      },
      {
        title: 'Integrate Stripe API Payment Gateway',
        description: 'Set up Stripe SDK on the backend server, configure webhooks, and secure API endpoints.',
        status: 'In Progress',
        priority: 'High',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        assignedTo: member2._id,
        projectId: project1._id
      },
      {
        title: 'Configure SEO Meta Tags',
        description: 'Ensure react-helmet or basic HTML headers are filled out with semantic keywords to increase rank search.',
        status: 'To Do',
        priority: 'Medium',
        deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        assignedTo: member1._id,
        projectId: project1._id
      },
      {
        title: 'Write Jest Unit Tests for Cart Operations',
        description: 'Increase coverage on items additions, price recalculations, and coupon validations.',
        status: 'To Do',
        priority: 'Low',
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        assignedTo: member2._id,
        projectId: project1._id
      }
    ]);

    // Create Tasks for Project 2
    await Task.create([
      {
        title: 'Initialize React Native Repository',
        description: 'Setup boilerplate folder struct, configure ESLint, Prettier, and push code to GitHub repository.',
        status: 'To Do',
        priority: 'Low',
        deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
        assignedTo: member1._id,
        projectId: project2._id
      },
      {
        title: 'Setup Push Notifications Service',
        description: 'Integrate Firebase Cloud Messaging (FCM) and Apple Push Notifications to enable alert updates.',
        status: 'To Do',
        priority: 'High',
        deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        assignedTo: member2._id,
        projectId: project2._id
      }
    ]);

    // Create Tasks for Project 3
    await Task.create([
      {
        title: 'OWASP Top 10 Vulnerability Scan',
        description: 'Search for potential XSS, SQLi, and authentication bypasses within Express routing rules.',
        status: 'Completed',
        priority: 'High',
        deadline: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        assignedTo: member2._id,
        projectId: project3._id
      },
      {
        title: 'Set security response headers using Helmet.js',
        description: 'Configure HSTS, Content-Security-Policy, and X-Content-Type-Options to shield web clients.',
        status: 'Completed',
        priority: 'Medium',
        deadline: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        assignedTo: member1._id,
        projectId: project3._id
      }
    ]);

    console.log('Tasks created successfully.');
    console.log('Seeding completed successfully!');
    mongoose.connection.close();
  } catch (error) {
    console.error('Seeding error:', error.message);
    mongoose.connection.close();
  }
};

seedData();
