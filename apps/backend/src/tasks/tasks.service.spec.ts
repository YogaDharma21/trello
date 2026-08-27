import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './entities/dto/create-task.dto';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('create should return task', async () => {
    const dto: CreateTaskDto = {
      title: 'Task 1',
      description: 'Description 1',
    };
    const task = await service.create(dto);
    expect(task.Id).toBe(4);
    expect(task.title).toBe(dto.title);
    expect(task.description).toBe(dto.description);
    expect(task.isDeleted).toBe(false);
    expect(service.findAll()).toHaveLength(2);
  });
});
