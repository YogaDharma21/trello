import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { NotFoundException } from '@nestjs/common';
import { AuthRequest } from 'src/core/request/auth';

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

  const mockUser = { id: 1, name: 'Test', email: 'test@test.com' };
  const mockReq = { authenticatedUser: mockUser } as unknown as AuthRequest;

  const mockService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        { provide: TasksService, useValue: mockService },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const dto = { title: 'Task 1', description: 'Description 1' };
      mockService.create.mockResolvedValue(mockTask);

      const result = await controller.create(mockReq, dto);

      expect(mockService.create).toHaveBeenCalledWith(mockUser.id, dto);
      expect(result).toEqual(mockTask);
    });
  });

  describe('findAll', () => {
    it('should return tasks', async () => {
      const tasks: Task[] = [mockTask];
      mockService.findAll.mockResolvedValue(tasks);

      const actual = await controller.findAll(mockReq);

      expect(actual).toBe(tasks);
    });

    it('should return empty tasks', async () => {
      mockService.findAll.mockResolvedValue([]);

      const tasks = await controller.findAll(mockReq);

      expect(tasks).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return task', async () => {
      mockService.findOne.mockResolvedValue(mockTask);

      const actual = await controller.findOne(mockReq, 1);

      expect(actual).toBe(mockTask);
    });

    it('should throw not found exception', async () => {
      mockService.findOne.mockResolvedValue(undefined);

      await expect(controller.findOne(mockReq, 1)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      const updatedTask = { ...mockTask, title: 'Updated' };
      mockService.update.mockResolvedValue(updatedTask);

      const result = await controller.update(mockReq, 1, { title: 'Updated' });

      expect(mockService.update).toHaveBeenCalledWith(mockUser.id, 1, {
        title: 'Updated',
      });
      expect(result).toEqual(updatedTask);
    });

    it('should throw not found exception when task not found', async () => {
      mockService.update.mockResolvedValue(undefined);

      await expect(
        controller.update(mockReq, 999, { title: 'Nope' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      const deletedTask = { ...mockTask, isDeleted: true };
      mockService.remove.mockResolvedValue(deletedTask);

      const result = await controller.remove(mockReq, 1);

      expect(mockService.remove).toHaveBeenCalledWith(mockUser.id, 1);
      expect(result).toEqual(deletedTask);
    });
  });
});
