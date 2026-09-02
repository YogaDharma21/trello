import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Version,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
  Req,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import type { AuthRequest } from 'src/core/request/auth';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Version('1')
  @Post()
  @HttpCode(HttpStatus.OK)
  // @UseGuards(AuthGuard)
  create(@Req() req: AuthRequest, @Body() dto: CreateTaskDto) {
    return this.tasksService.create(req.authenticatedUser.id, dto);
  }

  @Version('1')
  @Get()
  async findAll(@Req() req: AuthRequest) {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return this.tasksService.findAll(req.authenticatedUser.id);
  }

  @Version('1')
  @Get(':id')
  async findOne(@Req() req: AuthRequest, @Param('id') id: number) {
    const task = await this.tasksService.findOne(req.authenticatedUser.id, id);
    if (task === undefined) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  @Version('1')
  @Patch(':id')
  async update(
    @Req() req: AuthRequest,
    @Param('id') id: number,
    @Body() dto: UpdateTaskDto,
  ) {
    const task = await this.tasksService.update(
      req.authenticatedUser.id,
      id,
      dto,
    );
    if (task === undefined) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  @Version('1')
  @Delete(':id')
  async remove(@Req() req: AuthRequest, @Param('id') id: number) {
    return this.tasksService.remove(req.authenticatedUser.id, id);
  }
}
