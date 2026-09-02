import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpCode,
  HttpException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { UserLoggedDto } from './dto/user-logged.dto';
import { QueryFailedError } from 'typeorm';
import { rethrow } from '@nestjs/core/helpers/rethrow';
import { TokenDto } from 'src/auth/dto/token.dto';
import { SkipAuth } from 'src/core/decorators/skipAuth.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  @SkipAuth()
  async create(@Body() createUserDto: CreateUserDto) {
    try {
      await this.usersService.create(createUserDto);
    } catch (e) {
      if (e instanceof QueryFailedError) {
        const { code } = e.driverError;
        switch (code) {
          case '23505':
            throw new HttpException(
              'Email already exists',
              HttpStatus.CONFLICT,
            );
            break;
          default:
            console.log('unhandled error code', e.driverError.code);
            break;
        }
      }
      rethrow(e);
    }
  }

  @Post('login')
  @SkipAuth()
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto): Promise<TokenDto | null> {
    return this.usersService.login(dto);
  }

  @Get('profile/:id')
  findOne(@Param('id') id: number) {
    return this.usersService.findOne(+id);
  }
}
