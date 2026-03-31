import { Controller, Get } from '@nestjs/common';

import type { ApiResponse } from './common/interfaces/api-response.interface';

@Controller()
export class AppController {
  @Get('health')
  getHealth(): ApiResponse<{ status: string }> {
    return {
      data: {
        status: 'ok',
      },
    };
  }
}
