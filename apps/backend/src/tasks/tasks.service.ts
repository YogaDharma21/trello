import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './entities/task.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async create(dto: CreateTaskDto): Promise<Task> {
    const task = this.taskRepository.create({
      title: dto.title,
      description: dto.description,
    });
    return this.taskRepository.save(task);
  }

  async findAll(): Promise<Task[]> {
    return this.taskRepository.find({ where: { isDeleted: false } });
  }

  async findOne(id: number): Promise<Task | undefined> {
    const task = await this.taskRepository.findOne({
      where: { Id: id, isDeleted: false },
    });
    return task ?? undefined;
  }

  async update(id: number, dto: UpdateTaskDto): Promise<Task | undefined> {
    const task = await this.findOne(id);
    if (!task) {
      return undefined;
    }
    Object.assign(task, dto);
    task.updatedAt = Date.now();
    return this.taskRepository.save(task);
  }

  async remove(id: number): Promise<Task | undefined> {
    const task = await this.findOne(id);
    if (!task) {
      return undefined;
    }
    task.isDeleted = true;
    task.updatedAt = Date.now();
    return this.taskRepository.save(task);
  }
}
