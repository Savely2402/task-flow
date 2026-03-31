import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

interface CategoryResponse {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class CategoriesService {
  constructor(private readonly prismaService: PrismaService) {}

  async list(userId: string): Promise<CategoryResponse[]> {
    const categories = await this.prismaService.category.findMany({
      where: {
        userId,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return categories.map((category) => this.toCategoryResponse(category));
  }

  async create(userId: string, name: string): Promise<CategoryResponse> {
    const normalizedName = name.trim();
    const existingCategory = await this.prismaService.category.findFirst({
      where: {
        userId,
        name: normalizedName,
      },
    });

    if (existingCategory) {
      throw new ConflictException('Category with this name already exists.');
    }

    const category = await this.prismaService.category.create({
      data: {
        name: normalizedName,
        userId,
      },
    });

    return this.toCategoryResponse(category);
  }

  async update(userId: string, categoryId: string, name: string): Promise<CategoryResponse> {
    const category = await this.prismaService.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    const normalizedName = name.trim();

    if (normalizedName !== category.name) {
      const duplicate = await this.prismaService.category.findFirst({
        where: {
          userId,
          name: normalizedName,
        },
      });

      if (duplicate) {
        throw new ConflictException('Category with this name already exists.');
      }
    }

    const updatedCategory = await this.prismaService.category.update({
      where: {
        id: categoryId,
      },
      data: {
        name: normalizedName,
      },
    });

    return this.toCategoryResponse(updatedCategory);
  }

  async delete(userId: string, categoryId: string): Promise<{ success: boolean }> {
    const category = await this.prismaService.category.findFirst({
      where: {
        id: categoryId,
        userId,
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    await this.prismaService.category.delete({
      where: {
        id: categoryId,
      },
    });

    return {
      success: true,
    };
  }

  private toCategoryResponse(category: {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
  }): CategoryResponse {
    return {
      id: category.id,
      name: category.name,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    };
  }
}
