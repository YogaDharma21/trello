import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpCode,
  HttpException,
  Version,
  ParseIntPipe,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { TokenDto } from 'src/auth/dto/token.dto';
import { SkipAuth } from 'src/core/decorators/skipAuth.decorator';
import { QueryFailedError } from 'typeorm';
import { Logger } from '@nestjs/common';

@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Version('1')
  @Post('register')
  @SkipAuth()
  async create(@Body() createUserDto: CreateUserDto) {
    try {
      return await this.usersService.create(createUserDto);
    } catch (e) {
      if (e instanceof QueryFailedError) {
        const { code } = e.driverError as { code: string };
        if (code === '23505') {
          throw new HttpException('Email already exists', HttpStatus.CONFLICT);
        }
        this.logger.error(`Unhandled query error code: ${code}`, e.stack);
      }
      throw e;
    }
  }

  @Version('1')
  @Post('login')
  @SkipAuth()
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto): Promise<TokenDto | null> {
    return this.usersService.login(dto);
  }

  @Version('1')
  @Get('profile/:id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const user = await this.usersService.findOne(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
}
