import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { NotFoundException } from '@nestjs/common';

describe('TasksController', () => {
  let controller: TasksController;
  let service: TasksService;

  const mockTask: Task = {
    Id: 1,
    title: 'Task 1',
    description: 'Description 1',
    status: 'TODO',
    ownerId: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isDeleted: false,
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    service = module.get<TasksService>(TasksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('service should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return tasks', async () => {
      const tasks: Task[] = [mockTask];
      mockRepository.find.mockResolvedValue(tasks);

      const actual = await controller.findAll();

      expect(actual).toBe(tasks);
    });

    it('should return empty tasks', async () => {
      mockRepository.find.mockResolvedValue([]);

      const tasks = await controller.findAll();

      expect(tasks).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return task', async () => {
      mockRepository.findOne.mockResolvedValue(mockTask);

      const actual = await controller.findOne(1);

      expect(actual).toBe(mockTask);
    });

    it('should throw not found exception', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      expect(() => controller.findOne(1)).rejects.toThrow(NotFoundException);
    });
  });
});
