import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';

import type { ApiResponse } from '../common/interfaces/api-response.interface';
import type { CurrentUser } from '../common/interfaces/current-user.interface';
import { CurrentUserDecorator } from '../common/decorators/current-user.decorator';
import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Controller('categories')
@UseGuards(AccessTokenGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  async list(
    @CurrentUserDecorator() currentUser: CurrentUser,
  ): Promise<ApiResponse<Awaited<ReturnType<CategoriesService['list']>>>> {
    return {
      data: await this.categoriesService.list(currentUser.userId),
    };
  }

  @Post()
  async create(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Body() createCategoryDto: CreateCategoryDto,
  ): Promise<ApiResponse<Awaited<ReturnType<CategoriesService['create']>>>> {
    return {
      data: await this.categoriesService.create(currentUser.userId, createCategoryDto.name),
    };
  }

  @Patch(':categoryId')
  async update(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Param('categoryId') categoryId: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ): Promise<ApiResponse<Awaited<ReturnType<CategoriesService['update']>>>> {
    return {
      data: await this.categoriesService.update(currentUser.userId, categoryId, updateCategoryDto.name),
    };
  }

  @Delete(':categoryId')
  async delete(
    @CurrentUserDecorator() currentUser: CurrentUser,
    @Param('categoryId') categoryId: string,
  ): Promise<ApiResponse<Awaited<ReturnType<CategoriesService['delete']>>>> {
    return {
      data: await this.categoriesService.delete(currentUser.userId, categoryId),
    };
  }
}
