import { Body, Controller, Delete, Get, Param, Post, Put, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { MangaService } from './manga.service';
import { CreateMangaDto } from './dto/create-manga.dto';
import { UpdateMangaDto } from './dto/update-manga.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';

@ApiTags('manga')
@Controller('manga')
export class MangaController {
    constructor(private mangaService: MangaService) {}

    @Get('top')
    getTop() {
        return this.mangaService.getTop();
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get()
    findAll(@Request() req) {
        return this.mangaService.findAllByUser(req.user.id);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Get(':id')
    findOne(@Request() req, @Param('id') id: string) {
        return this.mangaService.findOne(+id, req.user.id);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Post()
    create(@Request() req, @Body() dto: CreateMangaDto) {
        return this.mangaService.create(req.user.id, dto);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Put(':id')
    update(@Request() req, @Param('id') id: string, @Body() dto: UpdateMangaDto) {
        return this.mangaService.update(+id, req.user.id, dto);
    }

    @ApiBearerAuth()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Delete(':id')
    remove(@Request() req, @Param('id') id: string) {
        return this.mangaService.remove(+id, req.user.id);
    }
}
