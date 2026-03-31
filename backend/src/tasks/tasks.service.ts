import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TaskPriority, TaskStatus } from '@prisma/client';

import { formatDateOnly, parseDateOnly } from '../common/utils/date-only';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

interface TaskCategoryResponse {
  id: string;
  name: string;
}

interface TaskResponse {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  categoryId: string | null;
  category: TaskCategoryResponse | null;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedTaskResponse {
  items: TaskResponse[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

const PAGE_SIZE = 10;

@Injectable()
export class TasksService {
  constructor(private readonly prismaService: PrismaService) {}

  async list(userId: string, query: ListTasksQueryDto): Promise<PaginatedTaskResponse> {
    const page = query.page ?? 1;
    const where: Prisma.TaskWhereInput = {
      userId,
      status: query.status,
      categoryId: query.categoryId,
    };
    const orderBy = this.getOrderBy(query.sortBy, query.sortOrder);
    const [items, total] = await Promise.all([
      this.prismaService.task.findMany({
        where,
        orderBy,
        include: {
          category: true,
        },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prismaService.task.count({ where }),
    ]);

    return {
      items: items.map((task) => this.toTaskResponse(task)),
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  }

  async getById(userId: string, taskId: string): Promise<TaskResponse> {
    const task = await this.prismaService.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
      include: {
        category: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found.');
    }

    return this.toTaskResponse(task);
  }

  async create(userId: string, createTaskDto: CreateTaskDto): Promise<TaskResponse> {
    await this.ensureCategoryOwnership(userId, createTaskDto.categoryId);

    const task = await this.prismaService.task.create({
      data: {
        userId,
        title: createTaskDto.title.trim(),
        status: createTaskDto.status ?? TaskStatus.active,
        priority: createTaskDto.priority ?? TaskPriority.medium,
        deadline: createTaskDto.deadline ? parseDateOnly(createTaskDto.deadline) : null,
        categoryId: createTaskDto.categoryId ?? null,
      },
      include: {
        category: true,
      },
    });

    return this.toTaskResponse(task);
  }

  async update(userId: string, taskId: string, updateTaskDto: UpdateTaskDto): Promise<TaskResponse> {
    const existingTask = await this.prismaService.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found.');
    }

    if (updateTaskDto.categoryId !== undefined && updateTaskDto.categoryId !== null) {
      await this.ensureCategoryOwnership(userId, updateTaskDto.categoryId);
    }

    const task = await this.prismaService.task.update({
      where: {
        id: taskId,
      },
      data: {
        title: updateTaskDto.title?.trim(),
        status: updateTaskDto.status,
        priority: updateTaskDto.priority,
        deadline:
          updateTaskDto.deadline === undefined
            ? undefined
            : updateTaskDto.deadline === null
              ? null
              : parseDateOnly(updateTaskDto.deadline),
        categoryId: updateTaskDto.categoryId === undefined ? undefined : updateTaskDto.categoryId,
      },
      include: {
        category: true,
      },
    });

    return this.toTaskResponse(task);
  }

  async delete(userId: string, taskId: string): Promise<{ success: boolean }> {
    const task = await this.prismaService.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found.');
    }

    await this.prismaService.task.delete({
      where: {
        id: taskId,
      },
    });

    return {
      success: true,
    };
  }

  private getOrderBy(
    sortBy?: 'createdAt' | 'deadline',
    sortOrder?: 'asc' | 'desc',
  ): Prisma.TaskOrderByWithRelationInput | Prisma.TaskOrderByWithRelationInput[] {
    const order = sortOrder ?? 'desc';

    if (sortBy === 'deadline') {
      return {
        deadline: {
          sort: order,
          nulls: 'last',
        },
      };
    }

    return {
      createdAt: order,
    };
  }

  private async ensureCategoryOwnership(userId: string, categoryId?: string): Promise<void> {
    if (!categoryId) {
      return;
    }

    const category = await this.prismaService.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    });

    if (!category) {
      throw new BadRequestException('Category does not belong to the current user.');
    }
  }

  private toTaskResponse(task: {
    id: string;
    title: string;
    status: TaskStatus;
    priority: TaskPriority;
    deadline: Date | null;
    categoryId: string | null;
    createdAt: Date;
    updatedAt: Date;
    category: { id: string; name: string } | null;
  }): TaskResponse {
    return {
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      deadline: formatDateOnly(task.deadline),
      categoryId: task.categoryId,
      category: task.category
        ? {
            id: task.category.id,
            name: task.category.name,
          }
        : null,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }
}
