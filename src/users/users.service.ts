import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) {}

    async findAll() {
        return this.prisma.user.findMany({
            select: {
                id: true,
                email: true,
                role: true,
                isVerified: true,
            },
        });
    }

    async findMangasByUser(userId: number) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { mangas: true },
        });
        if (!user) throw new NotFoundException('Utilisateur introuvable');
        return user.mangas;
    }
}
