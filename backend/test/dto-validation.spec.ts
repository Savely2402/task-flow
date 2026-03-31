import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { RegisterDto } from '../src/auth/dto/register.dto';
import { CreateCategoryDto } from '../src/categories/dto/create-category.dto';
import { CreateTaskDto } from '../src/tasks/dto/create-task.dto';
import { ListTasksQueryDto } from '../src/tasks/dto/list-tasks-query.dto';

async function getValidationErrors<T extends object>(dtoClass: new () => T, payload: object) {
  const instance = plainToInstance(dtoClass, payload);

  return validate(instance);
}

describe('DTO validation', () => {
  it('rejects invalid register payload', async () => {
    const errors = await getValidationErrors(RegisterDto, {
      email: 'invalid',
      password: '123',
    });

    expect(errors).not.toHaveLength(0);
  });

  it('accepts valid category payload', async () => {
    const errors = await getValidationErrors(CreateCategoryDto, {
      name: 'Work',
    });

    expect(errors).toHaveLength(0);
  });

  it('rejects invalid task deadline format', async () => {
    const errors = await getValidationErrors(CreateTaskDto, {
      title: 'Task',
      deadline: '2026/03/24',
    });

    expect(errors).not.toHaveLength(0);
  });

  it('transforms page query into a number', async () => {
    const query = plainToInstance(ListTasksQueryDto, {
      page: '2',
      sortBy: 'createdAt',
    });
    const errors = await validate(query);

    expect(errors).toHaveLength(0);
    expect(query.page).toBe(2);
  });
});
