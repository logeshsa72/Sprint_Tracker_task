import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

interface AuthenticatedRequest extends Request {
  user: { userId: string; email: string; role: Role };
}

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get('projects/:projectId/tasks')
  findByProject(@Param('projectId') projectId: string) {
    return this.tasksService.findByProject(projectId);
  }

  @Roles(Role.ADMIN)
  @Post('projects/:projectId/tasks')
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.tasksService.create(projectId, req.user.userId, dto);
  }

  // Must be registered before 'tasks/:id' so 'overdue' isn't captured as an :id param
  @Get('tasks/overdue')
  findOverdue() {
    return this.tasksService.findOverdue();
  }

  @Get('tasks/:id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch('tasks/:id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const task = await this.tasksService.findOne(id);

    const isAdmin = req.user.role === Role.ADMIN;
    const isAssignee = task.assigneeId === req.user.userId;

    if (!isAdmin && !isAssignee) {
      throw new ForbiddenException(
        'Only an admin or the assigned member can update this task',
      );
    }

    return this.tasksService.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete('tasks/:id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
