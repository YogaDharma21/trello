import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { NotFoundException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;

  const mockTask: Task = {
    id: 1,
    title: 'Task 1',
    description: 'Description 1',
    status: 'TODO',
    ownerId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    isDeleted: false,
  };

  const userId = 1;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a task', async () => {
      const dto = { title: 'Task 1', description: 'Description 1' };
      mockRepository.create.mockReturnValue(mockTask);
      mockRepository.save.mockResolvedValue(mockTask);

      const result = await service.create(userId, dto);

      expect(mockRepository.create).toHaveBeenCalledWith({
        ownerId: userId,
        title: dto.title,
        description: dto.description,
      });
      expect(mockRepository.save).toHaveBeenCalledWith(mockTask);
      expect(result).toEqual(mockTask);
    });
  });

  describe('findAll', () => {
    it('should return all non-deleted tasks for the user', async () => {
      const tasks = [mockTask];
      mockRepository.find.mockResolvedValue(tasks);

      const result = await service.findAll(userId);

      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { isDeleted: false, ownerId: userId },
      });
      expect(result).toEqual(tasks);
    });
  });

  describe('findOne', () => {
    it('should return a task by id', async () => {
      mockRepository.findOne.mockResolvedValue(mockTask);

      const result = await service.findOne(userId, 1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1, isDeleted: false, ownerId: userId },
      });
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      await expect(service.findOne(userId, 999)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update and return the task', async () => {
      const dto = { title: 'Updated' };
      const updatedTask = { ...mockTask, title: 'Updated' };
      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue(updatedTask);

      const result = await service.update(userId, 1, dto);

      expect(mockRepository.save).toHaveBeenCalled();
      expect(result.title).toBe('Updated');
    });

    it('should throw NotFoundException if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      await expect(
        service.update(userId, 999, { title: 'Nope' }),
      ).rejects.toThrow(NotFoundException);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should soft-delete the task', async () => {
      const deletedTask = { ...mockTask, isDeleted: true };
      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue(deletedTask);

      const result = await service.remove(userId, 1);

      expect(result.isDeleted).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      await expect(service.remove(userId, 999)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });
});
