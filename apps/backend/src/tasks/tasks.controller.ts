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
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Version('1')
  @Post()
  @HttpCode(HttpStatus.OK)
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Version('1')
  @Get()
  async findAll() {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return this.tasksService.findAll();
  }

  @Version('1')
  @Get(':id')
  async findOne(@Param('id') id: number) {
    const task = await this.tasksService.findOne(id);
    if (task === undefined) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  @Version('1')
  @Patch(':id')
  async update(@Param('id') id: number, @Body() dto: UpdateTaskDto) {
    const task = await this.tasksService.update(id, dto);
    if (task === undefined) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  @Version('1')
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return this.tasksService.remove(id);
  }
}
