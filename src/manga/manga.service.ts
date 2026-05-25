import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMangaDto } from './dto/create-manga.dto';
import { UpdateMangaDto } from './dto/update-manga.dto';

@Injectable()
export class MangaService {
    constructor(private prisma: PrismaService) {}

    async create(userId: number, dto: CreateMangaDto) {
        const title = dto.title
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
        return this.prisma.manga.create({
            data: { ...dto, title, userId },
        });
    }

    async findAllByUser(userId: number) {
        return this.prisma.manga.findMany({
            where: { userId },
        });
    }

    async findOne(id: number, userId: number) {
        const manga = await this.prisma.manga.findUnique({ where: { id } });
        if (!manga) throw new NotFoundException('Manga Introuvable');
        if (manga.userId !== userId) throw new ForbiddenException('Accès interdit');

        return manga;
    }

    async update(id: number, userId: number, dto: UpdateMangaDto) {
        const manga = await this.prisma.manga.findUnique({ where: { id } });
        if (!manga) throw new NotFoundException('Manga Introuvable');
        if (manga.userId !== userId) throw new ForbiddenException('Accès interdit');

        if (dto.title) {
            dto.title = dto.title
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ');
        }

        return this.prisma.manga.update({
            where: { id },
            data: dto,
        });
    }


    async remove(id: number, userId: number) {
        const manga = await this.prisma.manga.findUnique({ where: { id } });
        if (!manga) throw new NotFoundException('Manga introuvable');
        if (manga.userId !== userId) throw new ForbiddenException('Accès interdit');

        return this.prisma.manga.delete({ where: { id } });
    }

    async getTop() {
        return this.prisma.manga.groupBy({
            by: ['title'],
            _count: { title: true },
            orderBy: { _count: { title: 'desc' } },
            take: 10,
        });
    }
}
