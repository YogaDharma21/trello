import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

describe('UsersController', () => {
  let controller: UsersController;

  const mockService = {
    create: jest.fn(),
    login: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create (register)', () => {
    it('should register a user successfully', async () => {
      const dto = { name: 'John', email: 'john@test.com', password: 'secret' };
      mockService.create.mockResolvedValue({
        name: 'John',
        email: 'john@test.com',
      });

      const result = await controller.create(dto);

      expect(mockService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual({ name: 'John', email: 'john@test.com' });
    });

    it('should throw CONFLICT when email already exists', async () => {
      const dto = { name: 'John', email: 'john@test.com', password: 'secret' };
      const error = new QueryFailedError('query', [], new Error());
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (error as any).driverError = { code: '23505' };
      mockService.create.mockRejectedValue(error);

      await expect(controller.create(dto)).rejects.toThrow(HttpException);
      try {
        await controller.create(dto);
      } catch (e) {
        expect((e as HttpException).getStatus()).toBe(HttpStatus.CONFLICT);
      }
    });

    it('should rethrow non-duplicate query errors', async () => {
      const dto = { name: 'John', email: 'john@test.com', password: 'secret' };
      const error = new QueryFailedError('query', [], new Error());
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      (error as any).driverError = { code: '23503' };
      mockService.create.mockRejectedValue(error);

      await expect(controller.create(dto)).rejects.toThrow(QueryFailedError);
    });
  });

  describe('login', () => {
    it('should return a token on successful login', async () => {
      const dto = { email: 'john@test.com', password: 'secret' };
      const token = { kind: 'Bearer', token: 'jwt-token' };
      mockService.login.mockResolvedValue(token);

      const result = await controller.login(dto);

      expect(result).toEqual(token);
      expect(mockService.login).toHaveBeenCalledWith(dto);
    });

    it('should return null on failed login', async () => {
      mockService.login.mockResolvedValue(null);

      const result = await controller.login({
        email: 'nobody@test.com',
        password: 'wrong',
      });

      expect(result).toBeNull();
    });
  });

  describe('findOne', () => {
    it('should return user by id', async () => {
      const user = { id: 1, name: 'John', email: 'john@test.com' };
      mockService.findOne.mockResolvedValue(user);

      const result = await controller.findOne(1);

      expect(result).toEqual(user);
      expect(mockService.findOne).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when user not found', async () => {
      mockService.findOne.mockResolvedValue(null);

      await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });
});
