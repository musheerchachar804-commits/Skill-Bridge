const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const FreelancerProfile = require('./models/FreelancerProfile');
const Category = require('./models/Category');
const Service = require('./models/Service');
const Project = require('./models/Project');
const Review = require('./models/Review');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const Notification = require('./models/Notification');
const Report = require('./models/Report');
const { connectDB } = require('./config/db');

const seedDatabase = async () => {
  try {
    console.log('[Seed] Clearing existing collections...');
    await User.deleteMany();
    await FreelancerProfile.deleteMany();
    await Category.deleteMany();
    await Service.deleteMany();
    await Project.deleteMany();
    await Review.deleteMany();
    await Conversation.deleteMany();
    await Message.deleteMany();
    await Notification.deleteMany();
    await Report.deleteMany();

    console.log('[Seed] Seeding categories...');
    const categoriesData = [
      {
        name: 'Web & Software Development',
        slug: 'web-development',
        description: 'Custom web apps, full-stack development, API integrations, and bug fixes.',
        icon: 'Code',
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'UI/UX & Product Design',
        slug: 'design',
        description: 'Wireframes, Figma mockups, mobile UI kits, design systems, and branding.',
        icon: 'Palette',
        image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Mobile App Engineering',
        slug: 'mobile-apps',
        description: 'React Native, Flutter, iOS Swift, and Android native mobile development.',
        icon: 'Smartphone',
        image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Digital Marketing & SEO',
        slug: 'digital-marketing',
        description: 'Search engine optimization, Google Ads, social media growth, and conversion funnels.',
        icon: 'Megaphone',
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Content Writing & Copywriting',
        slug: 'content-writing',
        description: 'High-converting landing page copy, technical articles, and SEO blogs.',
        icon: 'FileText',
        image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Plumbing & Emergency Repairs',
        slug: 'plumbing-repairs',
        description: 'Residential and commercial leak repairs, drain cleaning, and pipe installations.',
        icon: 'Wrench',
        image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Electrical & Smart Home',
        slug: 'electrical-services',
        description: 'Certified wiring, breaker inspections, smart lighting, and solar setups.',
        icon: 'Zap',
        image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80'
      },
      {
        name: 'Photography & Video Production',
        slug: 'photography-video',
        description: 'Commercial product photography, video editing, drone footage, and reels.',
        icon: 'Camera',
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80'
      }
    ];

    const createdCategories = await Category.insertMany(categoriesData);
    const catMap = {};
    createdCategories.forEach(c => { catMap[c.slug] = c._id; });

    console.log('[Seed] Seeding users...');
    // 1 Admin
    const adminUser = await User.create({
      name: 'Platform Administrator',
      email: 'admin@skillbridge.com',
      password: 'Admin@123456',
      role: 'admin',
      phone: '+1 555-0100',
      location: { city: 'San Francisco', country: 'United States', address: '100 Market St' },
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
      bio: 'Head of platform safety, compliance, and systems architecture at SkillBridge.'
    });

    // 4 Freelancers
    const alexFreelancer = await User.create({
      name: 'Alex Rivera',
      email: 'alex.dev@skillbridge.com',
      password: 'Freelancer@123456',
      role: 'freelancer',
      phone: '+1 555-0111',
      location: { city: 'Austin', country: 'United States', address: 'Tech Ridge Boulevard' },
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Senior Full-Stack MERN & Cloud Architect with 8+ years building enterprise SaaS applications.'
    });

    const sarahFreelancer = await User.create({
      name: 'Sarah Chen',
      email: 'sarah.design@skillbridge.com',
      password: 'Freelancer@123456',
      role: 'freelancer',
      phone: '+1 555-0122',
      location: { city: 'Seattle', country: 'United States', address: 'Pine Street' },
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
      bio: 'Award-winning Product Designer specializing in intuitive web & mobile user experiences and design systems.'
    });

    const mikeFreelancer = await User.create({
      name: 'Mike Johnson',
      email: 'mike.plumber@skillbridge.com',
      password: 'Freelancer@123456',
      role: 'freelancer',
      phone: '+1 555-0133',
      location: { city: 'Chicago', country: 'United States', address: 'Michigan Ave' },
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bio: 'Licensed Master Plumber & home repairs specialist with over 12 years of reliable local service.'
    });

    const elenaFreelancer = await User.create({
      name: 'Elena Rostova',
      email: 'elena.content@skillbridge.com',
      password: 'Freelancer@123456',
      role: 'freelancer',
      phone: '+1 555-0144',
      location: { city: 'Boston', country: 'United States', address: 'Commonwealth Ave' },
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80',
      bio: 'Conversion copywriter and SEO content strategist helping tech brands rank #1 on Google.'
    });

    // 2 Clients
    const johnClient = await User.create({
      name: 'Johnathan Hayes',
      email: 'john.client@skillbridge.com',
      password: 'Client@123456',
      role: 'client',
      phone: '+1 555-0188',
      location: { city: 'New York', country: 'United States', address: 'Wall Street' },
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      bio: 'Founder at NovaTech Labs, constantly hiring top-tier freelance engineers and designers.'
    });

    const emilyClient = await User.create({
      name: 'Emily Davis',
      email: 'emily.client@skillbridge.com',
      password: 'Client@123456',
      role: 'client',
      phone: '+1 555-0199',
      location: { city: 'Denver', country: 'United States', address: '16th Street Mall' },
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      bio: 'Product Manager at Vantage Health, looking for design and local support contractors.'
    });

    console.log('[Seed] Seeding freelancer profiles...');
    await FreelancerProfile.create({
      user: alexFreelancer._id,
      title: 'Full-Stack MERN Developer & React Specialist',
      hourlyRate: 65,
      skills: ['React.js', 'Node.js', 'MongoDB', 'Express.js', 'Tailwind CSS', 'Next.js', 'Socket.IO'],
      category: catMap['web-development'],
      experienceLevel: 'Expert',
      languages: ['English', 'Spanish'],
      overview: 'Over 8 years building scalable MERN stack web applications, high performance APIs, and real-time platforms. Fast communicator, clean code advocate, and problem solver.',
      rating: 4.9,
      reviewsCount: 14,
      completedProjectsCount: 22,
      earnings: 12400,
      location: { city: 'Austin', country: 'United States' },
      portfolio: [
        {
          title: 'CloudMetrics SaaS Dashboard',
          description: 'Multi-tenant analytics dashboard with live websocket streaming and custom charts.',
          projectUrl: 'https://github.com/example/cloudmetrics',
          image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
          technologies: ['React', 'Node.js', 'Recharts', 'Tailwind']
        },
        {
          title: 'MarketFlow E-Commerce Platform',
          description: 'High conversion multi-vendor marketplace with secure Stripe payments.',
          projectUrl: 'https://github.com/example/marketflow',
          image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
          technologies: ['MongoDB', 'Express', 'React', 'Node']
        }
      ]
    });

    await FreelancerProfile.create({
      user: sarahFreelancer._id,
      title: 'Senior UI/UX Designer & Product Strategist',
      hourlyRate: 75,
      skills: ['Figma', 'UI/UX Design', 'Wireframing', 'Prototyping', 'Design Systems', 'User Research'],
      category: catMap['design'],
      experienceLevel: 'Expert',
      languages: ['English', 'Mandarin'],
      overview: 'Design professional with experience at top tech startups. I transform complex workflows into frictionless, aesthetically stunning interfaces that users adore.',
      rating: 5.0,
      reviewsCount: 19,
      completedProjectsCount: 28,
      earnings: 16800,
      location: { city: 'Seattle', country: 'United States' },
      portfolio: [
        {
          title: 'FinEdge Mobile Banking App',
          description: 'End-to-end design system and prototype for modern fintech application.',
          projectUrl: 'https://figma.com/@finedge',
          image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=600&q=80',
          technologies: ['Figma', 'Design Systems', 'Prototyping']
        }
      ]
    });

    await FreelancerProfile.create({
      user: mikeFreelancer._id,
      title: 'Certified Master Plumber & Emergency Repairs',
      hourlyRate: 50,
      skills: ['Emergency Plumbing', 'Pipe Fitting', 'Leak Detection', 'Drain Clearing', 'Water Heaters'],
      category: catMap['plumbing-repairs'],
      experienceLevel: 'Expert',
      languages: ['English'],
      overview: 'Licensed, bonded, and insured plumbing professional. Quick 1-hour emergency response in metropolitan Chicago with 100% satisfaction guarantee.',
      rating: 4.8,
      reviewsCount: 11,
      completedProjectsCount: 35,
      earnings: 9200,
      location: { city: 'Chicago', country: 'United States' }
    });

    await FreelancerProfile.create({
      user: elenaFreelancer._id,
      title: 'SEO Copywriter & Growth Content Strategist',
      hourlyRate: 45,
      skills: ['SEO Copywriting', 'Technical Writing', 'Blog Strategy', 'Landing Pages', 'Email Campaigns'],
      category: catMap['content-writing'],
      experienceLevel: 'Intermediate',
      languages: ['English', 'French'],
      overview: 'Crafting words that sell. I help SaaS and B2B tech companies increase organic search traffic and convert prospects into loyal customers.',
      rating: 4.9,
      reviewsCount: 8,
      completedProjectsCount: 15,
      earnings: 5400,
      location: { city: 'Boston', country: 'United States' }
    });

    console.log('[Seed] Seeding services...');
    const service1 = await Service.create({
      freelancer: alexFreelancer._id,
      category: catMap['web-development'],
      title: 'I will build a full-stack modern MERN web application with responsive UI',
      description: 'Get a clean, modern, production-grade web application built with React, Node.js, Express, and MongoDB. Includes responsive Tailwind CSS styling, secure JWT authentication, RESTful APIs, and lightning-fast Vite performance.',
      tags: ['MERN Stack', 'React.js', 'Node.js', 'Full Stack', 'Web Development'],
      startingPrice: 150,
      coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'
      ],
      pricing: {
        basic: {
          price: 150,
          deliveryDays: 3,
          revisions: 2,
          description: 'Single landing page with responsive React UI, contact form, and API integration.',
          features: ['1 Page', 'Responsive Design', 'API Integration', 'Source Code']
        },
        standard: {
          price: 350,
          deliveryDays: 7,
          revisions: 4,
          description: 'Multi-page full-stack MERN application with authentication and dashboard.',
          features: ['Up to 5 Pages', 'User Authentication', 'Database Schema', 'Admin Panel', 'Source Code']
        },
        premium: {
          price: 750,
          deliveryDays: 14,
          revisions: 8,
          description: 'Complete commercial SaaS web app with real-time sockets, payments, and deployment.',
          features: ['Complete SaaS Solution', 'Real-Time Chat', 'Payment Integration', 'Cloud Deployment', '30 Days Support']
        }
      },
      rating: 4.9,
      reviewsCount: 9,
      ordersCompleted: 12,
      location: { city: 'Austin', remoteAllowed: true }
    });

    const service2 = await Service.create({
      freelancer: sarahFreelancer._id,
      category: catMap['design'],
      title: 'I will design a modern SaaS web app UI/UX and complete Figma design system',
      description: 'Receive pixel-perfect, clean, conversion-focused UI/UX design tailored for modern web apps. Everything is structured in Figma with auto-layout, interactive components, responsive variants, and developer-ready handoff tokens.',
      tags: ['UI/UX', 'Figma', 'Web Design', 'Design System', 'SaaS'],
      startingPrice: 120,
      coverImage: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80'
      ],
      pricing: {
        basic: {
          price: 120,
          deliveryDays: 2,
          revisions: 3,
          description: 'High-fidelity Figma mockup for 1 core web page or mobile screen.',
          features: ['1 Screen Design', 'Figma Source File', 'Component Library', 'Asset Export']
        },
        standard: {
          price: 280,
          deliveryDays: 5,
          revisions: 5,
          description: 'Comprehensive UI design for up to 4 key screens with clickable prototype.',
          features: ['4 Key Screens', 'Interactive Prototype', 'Style Guide', 'Design System Tokens']
        },
        premium: {
          price: 600,
          deliveryDays: 10,
          revisions: 9,
          description: 'Full web application design system, 10+ screens, responsive breakpoints, and dark mode.',
          features: ['10+ Screens', 'Full Design System', 'Dark & Light Mode', 'Interactive Prototype', 'Developer Handoff']
        }
      },
      rating: 5.0,
      reviewsCount: 14,
      ordersCompleted: 18,
      location: { city: 'Seattle', remoteAllowed: true }
    });

    const service3 = await Service.create({
      freelancer: mikeFreelancer._id,
      category: catMap['plumbing-repairs'],
      title: 'I will provide certified plumbing inspection, emergency leak fix, and drain cleaning',
      description: 'Professional plumbing service with modern diagnostic tools. Leak repairs, pipe replacements, fixture installations, and water pressure restoration. Guaranteed workmanship by licensed professionals.',
      tags: ['Plumbing', 'Local Services', 'Emergency Repair', 'Drain Cleaning', 'Home Improvement'],
      startingPrice: 85,
      coverImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
      images: [
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80'
      ],
      pricing: {
        basic: {
          price: 85,
          deliveryDays: 1,
          revisions: 1,
          description: 'Full inspection and diagnostic report for plumbing issues.',
          features: ['On-site Inspection', 'Diagnostic Report', 'Quote Estimate']
        },
        standard: {
          price: 180,
          deliveryDays: 1,
          revisions: 1,
          description: 'Minor leak repair, fixture replacement, or basic drain unclogging.',
          features: ['Diagnostic Included', 'Standard Labor', 'Minor Parts Included', '90-Day Warranty']
        },
        premium: {
          price: 450,
          deliveryDays: 2,
          revisions: 2,
          description: 'Major emergency line repair, water heater replacement, or whole-house repiping.',
          features: ['Complete Diagnostic', 'Major Repair Labor', 'Full System Testing', '1-Year Warranty']
        }
      },
      rating: 4.8,
      reviewsCount: 8,
      ordersCompleted: 24,
      location: { city: 'Chicago', remoteAllowed: false }
    });

    console.log('[Seed] Seeding projects and workflow states...');
    // Completed project with review
    const completedProject = await Project.create({
      client: johnClient._id,
      freelancer: alexFreelancer._id,
      service: service1._id,
      title: 'DevOps Metrics Dashboard Web Application',
      description: 'Develop a fast React analytics interface with live charts and real-time MongoDB aggregation.',
      tier: 'standard',
      budget: 350,
      deliveryDays: 7,
      status: 'completed',
      requirements: 'Must use Tailwind CSS, Recharts, and provide clean modular architecture.',
      deliverables: [
        {
          title: 'Source Code Repository & Demo Build',
          fileUrl: 'https://github.com/example/devops-metrics',
          notes: 'Full source code tested and passed all unit and integration tests.'
        }
      ],
      timeline: [
        { status: 'pending', note: 'Project request submitted by Johnathan Hayes.', updatedAt: new Date(Date.now() - 10 * 86400000) },
        { status: 'in_progress', note: 'Alex Rivera accepted request and started architectural setup.', updatedAt: new Date(Date.now() - 9 * 86400000) },
        { status: 'completed', note: 'Alex Rivera delivered completed dashboard code.', updatedAt: new Date(Date.now() - 3 * 86400000) },
        { status: 'completed', note: 'Client confirmed completion and accepted delivery.', updatedAt: new Date(Date.now() - 2 * 86400000) }
      ],
      isReviewed: true,
      completionConfirmedByClient: true,
      completedAt: new Date(Date.now() - 2 * 86400000)
    });

    // Active in_progress project
    const activeProject = await Project.create({
      client: emilyClient._id,
      freelancer: sarahFreelancer._id,
      service: service2._id,
      title: 'HealthTech Patient Portal UI/UX Redesign',
      description: 'Complete visual redesign for patient onboarding, appointment booking, and lab result views.',
      tier: 'standard',
      budget: 280,
      deliveryDays: 5,
      status: 'in_progress',
      requirements: 'Focus on accessibility, high contrast, WCAG 2.1 compliance, and clear typography.',
      timeline: [
        { status: 'pending', note: 'Project request created by Emily Davis.', updatedAt: new Date(Date.now() - 3 * 86400000) },
        { status: 'in_progress', note: 'Sarah Chen accepted the project and shared initial wireframes.', updatedAt: new Date(Date.now() - 2 * 86400000) }
      ]
    });

    // Pending project request
    const pendingProject = await Project.create({
      client: johnClient._id,
      freelancer: mikeFreelancer._id,
      service: service3._id,
      title: 'Emergency Office Kitchen Drain Inspection & Repair',
      description: 'Kitchen drain is backing up into lower floor. Urgent on-site inspection requested.',
      tier: 'standard',
      budget: 180,
      deliveryDays: 1,
      status: 'pending',
      requirements: 'Please arrive before 2 PM if possible.',
      timeline: [
        { status: 'pending', note: 'Project request sent by Johnathan Hayes.', updatedAt: new Date() }
      ]
    });

    console.log('[Seed] Seeding review...');
    await Review.create({
      project: completedProject._id,
      client: johnClient._id,
      freelancer: alexFreelancer._id,
      service: service1._id,
      rating: 5,
      comment: 'Alex delivered phenomenal quality code ahead of schedule! The architecture is clean, responsive, and was easy for our internal team to deploy. Highly recommended!',
      response: 'Thank you Johnathan! It was a pleasure collaborating with your team.'
    });

    console.log('[Seed] Seeding sample conversations and messages...');
    const conversation = await Conversation.create({
      participants: [johnClient._id, alexFreelancer._id],
      project: completedProject._id,
      lastMessage: {
        text: 'Everything looks great on staging, thanks Alex!',
        sender: johnClient._id,
        createdAt: new Date()
      },
      unreadCounts: {
        [alexFreelancer._id.toString()]: 0,
        [johnClient._id.toString()]: 0
      }
    });

    await Message.create({
      conversation: conversation._id,
      sender: alexFreelancer._id,
      recipient: johnClient._id,
      text: 'Hi Johnathan! Thanks for starting the project. I have begun work on the analytics dashboard.'
    });

    await Message.create({
      conversation: conversation._id,
      sender: johnClient._id,
      recipient: alexFreelancer._id,
      text: 'Sounds great Alex! Let me know if you need any API documentation or extra credentials.'
    });

    console.log('[Seed] Seeding sample notifications...');
    await Notification.create({
      recipient: alexFreelancer._id,
      sender: johnClient._id,
      type: 'new_review',
      title: 'New 5-Star Review Received!',
      message: 'Johnathan Hayes rated your work 5 stars on "DevOps Metrics Dashboard Web Application".',
      link: '/freelancer/reviews',
      isRead: false
    });

    await Notification.create({
      recipient: sarahFreelancer._id,
      sender: emilyClient._id,
      type: 'request_created',
      title: 'Active Project in Progress',
      message: 'Work is currently ongoing for "HealthTech Patient Portal UI/UX Redesign".',
      link: '/freelancer/projects/active',
      isRead: true
    });

    console.log('[Seed] Seeding sample reports...');
    await Report.create([
      {
        reporter: johnClient._id,
        targetType: 'service',
        targetService: service3._id,
        targetUser: mikeFreelancer._id,
        reason: 'Pricing clarification needed on emergency surcharge',
        details: 'Please verify whether weekend emergency call-out fees are included in the standard package.',
        status: 'pending'
      },
      {
        reporter: emilyClient._id,
        targetType: 'user',
        targetUser: elenaFreelancer._id,
        reason: 'Delayed response inquiry',
        details: 'Initial inquiry took more than 48 hours, resolved after freelancer replied.',
        status: 'resolved',
        adminNotes: 'Verified response time and closed ticket with no violation.'
      }
    ]);

    console.log('===========================================================');
    console.log('✅ SkillBridge Database seeded successfully with demo data!');
    console.log('===========================================================');
    console.log('Admin Account:');
    console.log('  Email:    admin@skillbridge.com');
    console.log('  Password: Admin@123456');
    console.log('Freelancer Accounts:');
    console.log('  Email:    alex.dev@skillbridge.com       | Pass: Freelancer@123456');
    console.log('  Email:    sarah.design@skillbridge.com   | Pass: Freelancer@123456');
    console.log('  Email:    mike.plumber@skillbridge.com   | Pass: Freelancer@123456');
    console.log('Client Accounts:');
    console.log('  Email:    john.client@skillbridge.com    | Pass: Client@123456');
    console.log('  Email:    emily.client@skillbridge.com   | Pass: Client@123456');
    console.log('===========================================================');

    return true;
  } catch (err) {
    console.error('[Seed] Error during seeding:', err);
    throw err;
  }
};

if (require.main === module) {
  connectDB().then(() => {
    seedDatabase().then(() => {
      process.exit(0);
    }).catch(() => {
      process.exit(1);
    });
  });
}

module.exports = { seedDatabase };
