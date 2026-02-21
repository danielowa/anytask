import { PrismaClient, TaskCategory, TaskType, TaskStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create users
  const passwordHash = await bcrypt.hash('password123', 12);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      passwordHash,
      fullName: 'Alice Johnson',
      bio: 'Full-stack developer with 5 years of experience. Love building web and mobile apps.',
      phone: '+1234567890',
      ratingAvg: 4.8,
      ratingCount: 12,
      isVerified: true,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      passwordHash,
      fullName: 'Bob Smith',
      bio: 'Handyman and delivery expert. Available for local tasks in San Francisco.',
      phone: '+1987654321',
      ratingAvg: 4.5,
      ratingCount: 8,
      isVerified: true,
    },
  });

  const charlie = await prisma.user.upsert({
    where: { email: 'charlie@example.com' },
    update: {},
    create: {
      email: 'charlie@example.com',
      passwordHash,
      fullName: 'Charlie Davis',
      bio: 'Graphic designer and writer. Specializing in branding and content creation.',
      ratingAvg: 4.9,
      ratingCount: 15,
      isVerified: true,
    },
  });

  const diana = await prisma.user.upsert({
    where: { email: 'diana@example.com' },
    update: {},
    create: {
      email: 'diana@example.com',
      passwordHash,
      fullName: 'Diana Martinez',
      bio: 'Math and science tutor. Helping students succeed for over 3 years.',
      ratingAvg: 4.7,
      ratingCount: 20,
      isVerified: false,
    },
  });

  console.log('Created users:', { alice: alice.id, bob: bob.id, charlie: charlie.id, diana: diana.id });

  // Create tasks
  const task1 = await prisma.task.create({
    data: {
      posterId: alice.id,
      title: 'Build a landing page for my startup',
      description: 'I need a responsive landing page built with React. Should include a hero section, features section, pricing table, and contact form. Must be mobile-friendly and fast-loading.',
      category: TaskCategory.coding,
      type: TaskType.online,
      status: TaskStatus.open,
      budgetMin: 200,
      budgetMax: 500,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week
    },
  });

  const task2 = await prisma.task.create({
    data: {
      posterId: bob.id,
      title: 'Design a logo for my coffee shop',
      description: 'Looking for a creative designer to create a modern logo for "Bean & Brew" coffee shop. Need vector files, multiple color variations, and a brand style guide.',
      category: TaskCategory.design,
      type: TaskType.online,
      status: TaskStatus.open,
      budgetMin: 100,
      budgetMax: 300,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      posterId: alice.id,
      executorId: bob.id,
      title: 'Help me move apartments',
      description: 'Need help moving from my current apartment to a new one about 5 miles away. Two bedroom apartment, mostly boxes and some furniture. I have a truck already.',
      category: TaskCategory.moving,
      type: TaskType.in_person,
      status: TaskStatus.assigned,
      budgetMin: 80,
      budgetMax: 150,
      finalPrice: 120,
      locationLat: 37.7749,
      locationLng: -122.4194,
      locationAddress: '123 Market St, San Francisco, CA',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    },
  });

  const task4 = await prisma.task.create({
    data: {
      posterId: charlie.id,
      executorId: diana.id,
      title: 'Tutor me in calculus',
      description: 'I need help understanding differential equations and integration techniques. Looking for 5 one-hour sessions over the next two weeks. Can be online via video call.',
      category: TaskCategory.tutoring,
      type: TaskType.online,
      status: TaskStatus.in_progress,
      budgetMin: 150,
      budgetMax: 250,
      finalPrice: 200,
    },
  });

  const task5 = await prisma.task.create({
    data: {
      posterId: diana.id,
      executorId: charlie.id,
      title: 'Write blog posts about education technology',
      description: 'Need 3 well-researched blog posts (1000-1500 words each) about the latest trends in education technology. Topics: AI in classrooms, gamification, remote learning tools.',
      category: TaskCategory.writing,
      type: TaskType.online,
      status: TaskStatus.completed,
      budgetMin: 150,
      budgetMax: 300,
      finalPrice: 250,
    },
  });

  const task6 = await prisma.task.create({
    data: {
      posterId: bob.id,
      title: 'Fix a leaky faucet',
      description: 'Kitchen faucet has been dripping for a week. Need someone experienced with plumbing to fix or replace it. Parts will be provided.',
      category: TaskCategory.repair,
      type: TaskType.in_person,
      status: TaskStatus.open,
      budgetMin: 50,
      budgetMax: 100,
      locationLat: 37.7849,
      locationLng: -122.4094,
      locationAddress: '456 Valencia St, San Francisco, CA',
    },
  });

  console.log('Created tasks:', { task1: task1.id, task2: task2.id, task3: task3.id, task4: task4.id, task5: task5.id, task6: task6.id });

  // Create bids
  const bid1 = await prisma.bid.create({
    data: {
      taskId: task1.id,
      bidderId: charlie.id,
      amount: 350,
      message: 'I have extensive experience building landing pages with React. I can deliver a polished, responsive page within 5 days. Check out my portfolio for examples of similar work.',
    },
  });

  const bid2 = await prisma.bid.create({
    data: {
      taskId: task1.id,
      bidderId: diana.id,
      amount: 450,
      message: 'I specialize in high-converting landing pages. I will include A/B testing setup and analytics integration at no extra cost. Delivery in 4 days.',
    },
  });

  const bid3 = await prisma.bid.create({
    data: {
      taskId: task2.id,
      bidderId: charlie.id,
      amount: 200,
      message: 'As a professional graphic designer, I would love to create a unique logo for Bean & Brew. I will provide 3 initial concepts with unlimited revisions on the chosen design.',
    },
  });

  const bid4 = await prisma.bid.create({
    data: {
      taskId: task6.id,
      bidderId: bob.id,
      amount: 75,
      message: 'I am an experienced handyman and can fix or replace your faucet quickly. Available this weekend. I bring my own tools.',
      status: 'pending',
    },
  });

  console.log('Created bids:', { bid1: bid1.id, bid2: bid2.id, bid3: bid3.id, bid4: bid4.id });

  // Create messages for task3 (assigned task)
  await prisma.message.createMany({
    data: [
      {
        taskId: task3.id,
        senderId: alice.id,
        receiverId: bob.id,
        content: 'Hi Bob! Thanks for accepting the task. When would be a good time to move?',
        isRead: true,
      },
      {
        taskId: task3.id,
        senderId: bob.id,
        receiverId: alice.id,
        content: 'Hi Alice! I am available this Saturday morning. Would 9 AM work for you?',
        isRead: true,
      },
      {
        taskId: task3.id,
        senderId: alice.id,
        receiverId: bob.id,
        content: '9 AM works perfectly! I will have everything packed and ready. The new apartment is at 789 Oak St.',
        isRead: false,
      },
    ],
  });

  // Create reviews for task5 (completed task)
  await prisma.review.create({
    data: {
      taskId: task5.id,
      reviewerId: diana.id,
      revieweeId: charlie.id,
      rating: 5,
      comment: 'Charlie delivered excellent blog posts. Well-researched, engaging, and delivered on time. Highly recommended!',
    },
  });

  await prisma.review.create({
    data: {
      taskId: task5.id,
      reviewerId: charlie.id,
      revieweeId: diana.id,
      rating: 5,
      comment: 'Great client to work with. Clear requirements and prompt feedback. Would work with again!',
    },
  });

  // Create payment for task5 (completed)
  await prisma.payment.create({
    data: {
      taskId: task5.id,
      payerId: diana.id,
      payeeId: charlie.id,
      amount: 250,
      platformFee: 25,
      status: 'released',
      stripePaymentId: 'pi_mock_seed_001',
    },
  });

  // Create payment for task3 (held in escrow)
  await prisma.payment.create({
    data: {
      taskId: task3.id,
      payerId: alice.id,
      payeeId: bob.id,
      amount: 120,
      platformFee: 12,
      status: 'held',
      stripePaymentId: 'pi_mock_seed_002',
    },
  });

  // Create notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: alice.id,
        type: 'bid_received',
        title: 'New bid received',
        body: 'Charlie bid $350 on "Build a landing page for my startup"',
        data: { taskId: task1.id, bidId: bid1.id },
      },
      {
        userId: alice.id,
        type: 'bid_received',
        title: 'New bid received',
        body: 'Diana bid $450 on "Build a landing page for my startup"',
        data: { taskId: task1.id, bidId: bid2.id },
      },
      {
        userId: bob.id,
        type: 'bid_received',
        title: 'New bid received',
        body: 'Charlie bid $200 on "Design a logo for my coffee shop"',
        data: { taskId: task2.id, bidId: bid3.id },
        isRead: true,
      },
      {
        userId: charlie.id,
        type: 'payment',
        title: 'Payment released!',
        body: 'Payment of $225 has been released for "Write blog posts about education technology"',
        data: { taskId: task5.id },
        isRead: true,
      },
      {
        userId: diana.id,
        type: 'review',
        title: 'New review received',
        body: 'You received a 5-star review for "Write blog posts about education technology"',
        data: { taskId: task5.id },
      },
    ],
  });

  console.log('Seed completed successfully!');
  console.log('\nTest accounts (all passwords: "password123"):');
  console.log('  alice@example.com - Task poster');
  console.log('  bob@example.com   - Handyman/executor');
  console.log('  charlie@example.com - Designer/writer');
  console.log('  diana@example.com - Tutor');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
