import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import type { CurrentUser } from '../interfaces/current-user.interface';

interface RequestWithUser {
  user?: CurrentUser;
}

export const CurrentUserDecorator = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentUser => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();

    if (!request.user) {
      throw new Error('Authenticated user was not found in request context.');
    }

    return request.user;
  },
);
