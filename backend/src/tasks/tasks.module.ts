import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';

import { AccessTokenGuard } from '../common/guards/access-token.guard';
import { PrismaModule } from '../prisma/prisma.module';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [TasksController],
  providers: [TasksService, AccessTokenGuard],
})
export class TasksModule {}
