import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [CategoriesController],
  providers: [CategoriesService, AccessTokenGuard],
})
export class CategoriesModule {}
