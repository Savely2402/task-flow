import { GUARDS_METADATA } from '@nestjs/common/constants';

import { AccessTokenGuard } from '../src/common/guards/access-token.guard';
import { TasksController } from '../src/tasks/tasks.controller';
import { TasksService } from '../src/tasks/tasks.service';

describe('TasksController', () => {
  const tasksService = {
    list: jest.fn(),
    getById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  } as unknown as TasksService;

  let controller: TasksController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new TasksController(tasksService);
  });

  it('protects the controller with access guard', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, TasksController) as unknown[];

    expect(guards).toContain(AccessTokenGuard);
  });

  it('wraps list response into { data }', async () => {
    (tasksService.list as jest.Mock).mockResolvedValue({ items: [], page: 1 });

    await expect(
      controller.list({ userId: 'user-1', email: 'a@b.com' }, { page: 1 }),
    ).resolves.toEqual({
      data: { items: [], page: 1 },
    });
  });
});
