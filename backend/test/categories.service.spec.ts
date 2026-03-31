import { ConflictException, NotFoundException } from '@nestjs/common';

import { CategoriesService } from '../src/categories/categories.service';
import { PrismaService } from '../src/prisma/prisma.service';

describe('CategoriesService', () => {
  const prismaService = {
    category: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  } as unknown as PrismaService;

  let service: CategoriesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CategoriesService(prismaService);
  });

  it('creates a category', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue(null);
    (prismaService.category.create as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      name: 'Work',
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-24T00:00:00.000Z'),
    });

    await expect(service.create('user-1', ' Work ')).resolves.toMatchObject({
      id: 'cat-1',
      name: 'Work',
    });
  });

  it('rejects duplicate category name for same user', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      name: 'Work',
    });

    await expect(service.create('user-1', 'Work')).rejects.toBeInstanceOf(ConflictException);
  });

  it('updates a category', async () => {
    (prismaService.category.findFirst as jest.Mock)
      .mockResolvedValueOnce({
        id: 'cat-1',
        name: 'Work',
      })
      .mockResolvedValueOnce(null);
    (prismaService.category.update as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      name: 'Personal',
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-24T00:00:00.000Z'),
    });

    await expect(service.update('user-1', 'cat-1', 'Personal')).resolves.toMatchObject({
      name: 'Personal',
    });
  });

  it('rejects rename collision', async () => {
    (prismaService.category.findFirst as jest.Mock)
      .mockResolvedValueOnce({
        id: 'cat-1',
        name: 'Work',
      })
      .mockResolvedValueOnce({
        id: 'cat-2',
        name: 'Personal',
      });

    await expect(service.update('user-1', 'cat-1', 'Personal')).rejects.toBeInstanceOf(ConflictException);
  });

  it('deletes only owned category', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      userId: 'user-1',
    });
    (prismaService.category.delete as jest.Mock).mockResolvedValue({
      id: 'cat-1',
    });

    await expect(service.delete('user-1', 'cat-1')).resolves.toEqual({
      success: true,
    });
  });

  it('enforces user isolation on delete', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(service.delete('user-2', 'cat-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
