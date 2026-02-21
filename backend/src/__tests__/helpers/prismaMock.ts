import { PrismaClient } from '@prisma/client';

// Create a deep mock of PrismaClient for unit testing
type MockPrismaClient = {
  [K in keyof PrismaClient]: K extends `$${string}`
    ? jest.Mock
    : {
        findUnique: jest.Mock;
        findFirst: jest.Mock;
        findMany: jest.Mock;
        create: jest.Mock;
        update: jest.Mock;
        updateMany: jest.Mock;
        delete: jest.Mock;
        deleteMany: jest.Mock;
        count: jest.Mock;
        aggregate: jest.Mock;
        upsert: jest.Mock;
      };
};

function createModelMock() {
  return {
    findUnique: jest.fn(),
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    delete: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
    aggregate: jest.fn(),
    upsert: jest.fn(),
  };
}

export function createMockPrisma(): MockPrismaClient {
  return {
    user: createModelMock(),
    task: createModelMock(),
    bid: createModelMock(),
    message: createModelMock(),
    payment: createModelMock(),
    review: createModelMock(),
    notification: createModelMock(),
    refreshToken: createModelMock(),
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(),
    $queryRaw: jest.fn(),
    $executeRaw: jest.fn(),
  } as unknown as MockPrismaClient;
}

// Single mock instance that can be used across tests
const prismaMock = createMockPrisma();

// Mock the database module
jest.mock('../../config/database', () => ({
  __esModule: true,
  default: prismaMock,
}));

export default prismaMock;
