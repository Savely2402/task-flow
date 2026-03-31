import { GUARDS_METADATA } from '@nestjs/common/constants';

import { CategoriesController } from '../src/categories/categories.controller';
import { CategoriesService } from '../src/categories/categories.service';
import { AccessTokenGuard } from '../src/common/guards/access-token.guard';

describe('CategoriesController', () => {
  const categoriesService = {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  } as unknown as CategoriesService;

  let controller: CategoriesController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new CategoriesController(categoriesService);
  });

  it('protects the controller with access guard', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, CategoriesController) as unknown[];

    expect(guards).toContain(AccessTokenGuard);
  });

  it('wraps list response into { data }', async () => {
    (categoriesService.list as jest.Mock).mockResolvedValue([{ id: 'cat-1' }]);

    await expect(controller.list({ userId: 'user-1', email: 'a@b.com' })).resolves.toEqual({
      data: [{ id: 'cat-1' }],
    });
  });
});
