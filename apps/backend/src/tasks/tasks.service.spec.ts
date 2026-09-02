import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';

describe('TasksService', () => {
  let service: TasksService;
  let repository: Repository<Task>;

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
    repository = module.get<Repository<Task>>(getRepositoryToken(Task));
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
        where: { Id: 1, isDeleted: false, ownerId: userId },
      });
      expect(result).toEqual(mockTask);
    });

    it('should return undefined if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      const result = await service.findOne(userId, 999);

      expect(result).toBeUndefined();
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
      expect(result?.title).toBe('Updated');
    });

    it('should return undefined if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      const result = await service.update(userId, 999, { title: 'Nope' });

      expect(result).toBeUndefined();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('should soft-delete the task', async () => {
      const deletedTask = { ...mockTask, isDeleted: true };
      mockRepository.findOne.mockResolvedValue(mockTask);
      mockRepository.save.mockResolvedValue(deletedTask);

      const result = await service.remove(userId, 1);

      expect(result?.isDeleted).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should return undefined if task not found', async () => {
      mockRepository.findOne.mockResolvedValue(undefined);

      const result = await service.remove(userId, 999);

      expect(result).toBeUndefined();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });
});
