import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthUser } from '../auth/types/jwt-payload.type.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guards.js';
import { Roles } from '../auth/decorator/roles.decorator.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserService } from './user.service.js';

type AuthenticatedRequest = { user: AuthUser };

@Controller('users')
export class UserController {
  constructor(private readonly users: UserService) {}

  @Post('register')
  register(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Request() request: AuthenticatedRequest) {
    return this.users.findOne(
      request.user.userId,
      request.user.userId,
      request.user.role,
    );
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  updateMe(
    @Request() request: AuthenticatedRequest,
    @Body() dto: UpdateUserDto,
  ) {
    return this.users.update(request.user.userId, dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  findAll() {
    return this.users.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Request() request: AuthenticatedRequest,
  ) {
    return this.users.findOne(id, request.user.userId, request.user.role);
  }
}
