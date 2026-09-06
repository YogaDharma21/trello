import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async create(userId: number, dto: CreateTaskDto): Promise<Task> {
    this.logger.debug(`user ${userId} creating task ${dto.title}`);
    const task = this.taskRepository.create({
      ownerId: userId,
      title: dto.title,
      description: dto.description,
    });
    return this.taskRepository.save(task);
  }

  async findAll(userId: number): Promise<Task[]> {
    return this.taskRepository.find({
      where: { isDeleted: false, ownerId: userId },
    });
  }

  async findOne(userId: number, id: number): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id, isDeleted: false, ownerId: userId },
    });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async update(userId: number, id: number, dto: UpdateTaskDto): Promise<Task> {
    const task = await this.findOne(userId, id);
    Object.assign(task, dto);
    return this.taskRepository.save(task);
  }

  async remove(userId: number, id: number): Promise<Task> {
    const task = await this.findOne(userId, id);
    task.isDeleted = true;
    return this.taskRepository.save(task);
  }
}
