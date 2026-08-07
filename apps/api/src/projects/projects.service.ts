import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TaskStatus } from '../common/enums';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.project.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findOneWithTaskCounts(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: { tasks: { select: { status: true } } },
    });

    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }

    const tasks = project.tasks;
    const taskCountByStatus = {
      [TaskStatus.TODO]: tasks.filter((t) => t.status === TaskStatus.TODO).length,
      [TaskStatus.IN_PROGRESS]: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
      [TaskStatus.DONE]: tasks.filter((t) => t.status === TaskStatus.DONE).length,
    };

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      createdAt: project.createdAt,
      taskCount: tasks.length,
      taskCountByStatus,
    };
  }

  create(dto: CreateProjectDto) {
    return this.prisma.project.create({ data: dto });
  }

  async update(id: string, dto: UpdateProjectDto) {
    await this.ensureExists(id);
    return this.prisma.project.update({ where: { id }, data: dto });
  }

  async remove(id: string): Promise<void> {
    await this.ensureExists(id);
    // MongoDB has no real foreign keys; with relationMode="prisma" Prisma emulates
    // onDelete: Cascade for the Task.project relation, but we delete explicitly
    // here too so the cascade is guaranteed regardless of relationMode config.
    await this.prisma.task.deleteMany({ where: { projectId: id } });
    await this.prisma.project.delete({ where: { id } });
  }

  private async ensureExists(id: string): Promise<void> {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) {
      throw new NotFoundException(`Project ${id} not found`);
    }
  }
}
