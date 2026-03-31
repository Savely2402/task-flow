import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';

import type { ApiResponse } from '../common/interfaces/api-response.interface';
import type { CurrentUser } from '../common/interfaces/current-user.interface';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator';
import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTasksQueryDto } from './dto/list-tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(AccessTokenGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async list(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Query() query: ListTasksQueryDto,
  ): Promise<ApiResponse<Awaited<ReturnType<TasksService['list']>>>> {
    return {
      data: await this.tasksService.list(currentUser.userId, query),
    };
  }

  @Get(':taskId')
  async getById(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Param('taskId') taskId: string,
  ): Promise<ApiResponse<Awaited<ReturnType<TasksService['getById']>>>> {
    return {
      data: await this.tasksService.getById(currentUser.userId, taskId),
    };
  }

  @Post()
  async create(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Body() createTaskDto: CreateTaskDto,
  ): Promise<ApiResponse<Awaited<ReturnType<TasksService['create']>>>> {
    return {
      data: await this.tasksService.create(currentUser.userId, createTaskDto),
    };
  }

  @Patch(':taskId')
  async update(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Param('taskId') taskId: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ): Promise<ApiResponse<Awaited<ReturnType<TasksService['update']>>>> {
    return {
      data: await this.tasksService.update(currentUser.userId, taskId, updateTaskDto),
    };
  }

  @Delete(':taskId')
  async delete(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Param('taskId') taskId: string,
  ): Promise<ApiResponse<Awaited<ReturnType<TasksService['delete']>>>> {
    return {
      data: await this.tasksService.delete(currentUser.userId, taskId),
    };
  }
}
