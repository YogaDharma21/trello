import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<CreateUserDto> {
    const salt = bcrypt.genSaltSync(10);
    const timestamp = Date.now();

    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      passwordHash: bcrypt.hashSync(dto.password, salt),
      isDeleted: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    return this.userRepository.save(user).then((user) => {
      return new CreateUserDto(user.name, user.email);
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }
}
