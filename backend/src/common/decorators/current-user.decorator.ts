import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RolUsuario } from '../enums/rol-usuario.enum.js';

export interface AuthUser {
  id: string;
  email: string;
  rol: RolUsuario;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUser }>();
    return request.user;
  },
);
