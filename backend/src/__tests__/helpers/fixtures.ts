export const testUsers = {
  poster: {
    email: 'poster@test.com',
    password: 'TestPassword123!',
    fullName: 'Test Poster',
  },
  executor: {
    email: 'executor@test.com',
    password: 'TestPassword456!',
    fullName: 'Test Executor',
  },
  stranger: {
    email: 'stranger@test.com',
    password: 'TestPassword789!',
    fullName: 'Test Stranger',
  },
};

export const testTask = {
  title: 'Fix my website bug',
  description: 'There is a CSS issue on the homepage that needs fixing',
  category: 'coding' as const,
  type: 'online' as const,
  budgetMin: 50,
  budgetMax: 150,
};

export const testTaskInPerson = {
  title: 'Help me move furniture',
  description: 'Need help moving a couch from 2nd floor to ground level',
  category: 'moving' as const,
  type: 'in_person' as const,
  budgetMin: 80,
  budgetMax: 200,
  locationLat: 40.7128,
  locationLng: -74.006,
  locationAddress: '123 Main St, New York, NY',
};

export const testBid = {
  amount: 100,
  message: 'I can help with this! I have 5 years of experience.',
};

export const testReview = {
  rating: 5,
  comment: 'Great work, highly recommended!',
};

export const testMessage = {
  content: 'Hi, I am interested in this task. Can you provide more details?',
};

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
