import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { AuthService } from 'src/auth/auth.service';
import * as bcrypt from 'bcrypt';

jest.mock('bcrypt');

describe('UsersService', () => {
  let service: UsersService;

  const mockUser: User = {
    id: 1,
    name: 'John',
    email: 'john@test.com',
    passwordHash: 'hashed-password',
    createdAt: new Date(),
    updatedAt: new Date(),
    isDeleted: false,
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOneBy: jest.fn(),
  };

  const mockAuthService = {
    genToken: jest.fn(),
    verifyToken: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    (bcrypt.genSaltSync as jest.Mock).mockReturnValue('salt');
    (bcrypt.hashSync as jest.Mock).mockReturnValue('hashed-password');
    (bcrypt.compareSync as jest.Mock).mockReturnValue(false);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: mockRepository },
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create and return a user', async () => {
      const dto = { name: 'John', email: 'john@test.com', password: 'secret' };
      mockRepository.create.mockReturnValue(mockUser);
      mockRepository.save.mockResolvedValue(mockUser);

      const result = await service.create(dto);

      expect(bcrypt.genSaltSync).toHaveBeenCalledWith(10);
      expect(bcrypt.hashSync).toHaveBeenCalledWith('secret', 'salt');
      expect(mockRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'John',
          email: 'john@test.com',
          passwordHash: 'hashed-password',
          isDeleted: false,
        }),
      );
      expect(mockRepository.save).toHaveBeenCalled();
      expect(result).toEqual({ name: 'John', email: 'john@test.com' });
    });
  });

  describe('login', () => {
    it('should return a token when credentials are valid', async () => {
      const dto = { email: 'john@test.com', password: 'secret' };
      mockRepository.findOneBy.mockResolvedValue(mockUser);
      (bcrypt.compareSync as jest.Mock).mockReturnValue(true);
      mockAuthService.genToken.mockResolvedValue({
        kind: 'Bearer',
        token: 'jwt-token',
      });

      const result = await service.login(dto);

      expect(mockRepository.findOneBy).toHaveBeenCalledWith({
        email: 'john@test.com',
        isDeleted: false,
      });
      expect(bcrypt.compareSync).toHaveBeenCalledWith(
        'secret',
        'hashed-password',
      );
      expect(mockAuthService.genToken).toHaveBeenCalledWith(mockUser);
      expect(result).toEqual({ kind: 'Bearer', token: 'jwt-token' });
    });

    it('should return null when user not found', async () => {
      mockRepository.findOneBy.mockResolvedValue(null);

      const result = await service.login({
        email: 'nobody@test.com',
        password: 'secret',
      });

      expect(result).toBeNull();
      expect(mockAuthService.genToken).not.toHaveBeenCalled();
    });

    it('should return null when password does not match', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockUser);
      (bcrypt.compareSync as jest.Mock).mockReturnValue(false);

      const result = await service.login({
        email: 'john@test.com',
        password: 'wrong',
      });

      expect(result).toBeNull();
      expect(mockAuthService.genToken).not.toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a user when found', async () => {
      mockRepository.findOneBy.mockResolvedValue(mockUser);

      const result = await service.findOne(1);

      expect(result).toEqual({ id: 1, name: 'John', email: 'john@test.com' });
    });

    it('should return null when user not found', async () => {
      mockRepository.findOneBy.mockResolvedValue(null);

      const result = await service.findOne(999);

      expect(result).toBeNull();
    });
  });
});
