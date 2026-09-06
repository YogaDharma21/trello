import { Injectable, Logger } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserCreatedDto } from './dto/user-created.dto';
import { LoginDto } from './dto/login.dto';
import { UserLoggedDto } from './dto/user-logged.dto';
import { AuthService } from 'src/auth/auth.service';
import { TokenDto } from 'src/auth/dto/token.dto';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    private readonly authService: AuthService,
  ) {}

  async create(dto: CreateUserDto): Promise<UserCreatedDto> {
    const salt = bcrypt.genSaltSync(10);

    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash: bcrypt.hashSync(dto.password, salt),
      isDeleted: false,
    });

    const saved = await this.userRepository.save(user);
    this.logger.log(`User created: ${saved.email}`);
    return { name: saved.name, email: saved.email };
  }

  async login(dto: LoginDto): Promise<TokenDto | null> {
    const user = await this.userRepository.findOneBy({
      email: dto.email,
      isDeleted: false,
    });

    if (!user) {
      return null;
    }

    const matched = bcrypt.compareSync(dto.password, user.passwordHash);
    if (!matched) {
      return null;
    }
    return this.authService.genToken(user);
  }

  async findOne(id: number): Promise<UserLoggedDto | null> {
    const user = await this.userRepository.findOneBy({ id, isDeleted: false });
    if (!user) {
      return null;
    }
    return { id: user.id, name: user.name, email: user.email };
  }
}
