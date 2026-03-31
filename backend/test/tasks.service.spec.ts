import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TaskPriority, TaskStatus } from '@prisma/client';

import { PrismaService } from '../src/prisma/prisma.service';
import { TasksService } from '../src/tasks/tasks.service';

describe('TasksService', () => {
  const prismaService = {
    task: {
      findMany: jest.fn(),
      count: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    category: {
      findFirst: jest.fn(),
    },
  } as unknown as PrismaService;

  let service: TasksService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TasksService(prismaService);
  });

  it('creates a task with defaults', async () => {
    (prismaService.task.create as jest.Mock).mockResolvedValue({
      id: 'task-1',
      title: 'Task',
      status: TaskStatus.active,
      priority: TaskPriority.medium,
      deadline: null,
      categoryId: null,
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-24T00:00:00.000Z'),
      category: null,
    });

    const result = await service.create('user-1', {
      title: ' Task ',
    });

    expect(result.title).toBe('Task');
    expect(result.priority).toBe(TaskPriority.medium);
    expect(prismaService.task.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          status: TaskStatus.active,
          priority: TaskPriority.medium,
        }),
      }),
    );
  });

  it('creates a task with owned category', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      userId: 'user-1',
    });
    (prismaService.task.create as jest.Mock).mockResolvedValue({
      id: 'task-1',
      title: 'Task',
      status: TaskStatus.active,
      priority: TaskPriority.high,
      deadline: new Date('2026-03-30T00:00:00.000Z'),
      categoryId: 'cat-1',
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-24T00:00:00.000Z'),
      category: { id: 'cat-1', name: 'Work' },
    });

    const result = await service.create('user-1', {
      title: 'Task',
      categoryId: 'cat-1',
      priority: TaskPriority.high,
      deadline: '2026-03-30',
    });

    expect(result.categoryId).toBe('cat-1');
    expect(result.deadline).toBe('2026-03-30');
  });

  it('rejects foreign category usage', async () => {
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(
      service.create('user-1', {
        title: 'Task',
        categoryId: 'foreign-cat',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns owned task by id', async () => {
    (prismaService.task.findFirst as jest.Mock).mockResolvedValue({
      id: 'task-1',
      title: 'Task',
      status: TaskStatus.active,
      priority: TaskPriority.medium,
      deadline: null,
      categoryId: null,
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-24T00:00:00.000Z'),
      category: null,
    });

    await expect(service.getById('user-1', 'task-1')).resolves.toMatchObject({
      id: 'task-1',
    });
  });

  it('enforces user isolation on lookup', async () => {
    (prismaService.task.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(service.getById('user-2', 'task-1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('updates editable fields', async () => {
    (prismaService.task.findFirst as jest.Mock).mockResolvedValue({
      id: 'task-1',
      userId: 'user-1',
    });
    (prismaService.category.findFirst as jest.Mock).mockResolvedValue({
      id: 'cat-1',
      userId: 'user-1',
    });
    (prismaService.task.update as jest.Mock).mockResolvedValue({
      id: 'task-1',
      title: 'Updated',
      status: TaskStatus.completed,
      priority: TaskPriority.low,
      deadline: new Date('2026-04-01T00:00:00.000Z'),
      categoryId: 'cat-1',
      createdAt: new Date('2026-03-24T00:00:00.000Z'),
      updatedAt: new Date('2026-03-25T00:00:00.000Z'),
      category: { id: 'cat-1', name: 'Work' },
    });

    const result = await service.update('user-1', 'task-1', {
      title: 'Updated',
      status: TaskStatus.completed,
      priority: TaskPriority.low,
      deadline: '2026-04-01',
      categoryId: 'cat-1',
    });

    expect(result.status).toBe(TaskStatus.completed);
    expect(result.priority).toBe(TaskPriority.low);
    expect(result.deadline).toBe('2026-04-01');
  });

  it('deletes only owned task', async () => {
    (prismaService.task.findFirst as jest.Mock).mockResolvedValue({
      id: 'task-1',
      userId: 'user-1',
    });
    (prismaService.task.delete as jest.Mock).mockResolvedValue({
      id: 'task-1',
    });

    await expect(service.delete('user-1', 'task-1')).resolves.toEqual({
      success: true,
    });
  });

  it('builds filtered paginated list with deadline sorting and nulls last', async () => {
    (prismaService.task.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'task-1',
        title: 'Task',
        status: TaskStatus.active,
        priority: TaskPriority.medium,
        deadline: new Date('2026-04-01T00:00:00.000Z'),
        categoryId: 'cat-1',
        createdAt: new Date('2026-03-24T00:00:00.000Z'),
        updatedAt: new Date('2026-03-24T00:00:00.000Z'),
        category: { id: 'cat-1', name: 'Work' },
      },
    ]);
    (prismaService.task.count as jest.Mock).mockResolvedValue(11);

    const result = await service.list('user-1', {
      page: 2,
      status: TaskStatus.active,
      categoryId: 'cat-1',
      sortBy: 'deadline',
      sortOrder: 'asc',
    });

    expect(result.page).toBe(2);
    expect(result.totalPages).toBe(2);
    expect(prismaService.task.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: 'user-1',
          status: TaskStatus.active,
          categoryId: 'cat-1',
        },
        orderBy: {
          deadline: {
            sort: 'asc',
            nulls: 'last',
          },
        },
        skip: 10,
        take: 10,
      }),
    );
  });
});
