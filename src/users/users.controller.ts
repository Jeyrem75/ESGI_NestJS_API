import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) {}

    @Roles('ADMIN')
    @Get()
    findAll() {
        return this.usersService.findAll();
    }

    @Roles('ADMIN')
    @Get(':id/manga')
    findMangasByUser(@Param('id') id: string) {
        return this.usersService.findMangasByUser(+id);
    }
}
