import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { MailerService } from '@nestjs-modules/mailer';
import { randomBytes } from 'crypto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwt: JwtService,
        private mailer: MailerService,
    ) {}

    async register(dto: RegisterDto) {
        const existing = await this.prisma.user.findUnique({
            where: { email: dto.email }
        });
        if (existing) throw new BadRequestException('Email déjà utilisé');

        const hash = await bcrypt.hash(dto.password, 10);
        const emailToken = randomBytes(32).toString('hex');

        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                password: hash,
                emailToken,
            },
        });

        await this.mailer.sendMail({
            to: user.email,
            subject: 'Confirme ton compte MangaTracker',
            text: `Ton token de validation : ${emailToken}`,
        });

        return { message: 'Inscription réussie, vérifie ton email !' };
    }

    async verifyEmail(token: string) {
        const user =  await this.prisma.user.findFirst({
            where: { emailToken: token },
        });
        if (!user) throw new BadRequestException('Token invalide');

        await this.prisma.user.update({
            where: { id: user.id },
            data: { isVerified: true, emailToken: null },
        });

        return { message: 'Email vérifié !' };
    }

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({
            where: { email: dto.email },
        });
        if (!user) throw new BadRequestException('Identifiants invalides');
        if (!user.isVerified) throw new BadRequestException('Email non vérifié');

        const valid = await bcrypt.compare(dto.password, user.password);
        if (!valid) throw new BadRequestException('Identifiants invalides');

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000);

        await this.prisma.user.update({
            where: { id: user.id },
            data: { twoFACode: code, twoFAExpires: expires },
        });
        
        await this.mailer.sendMail({
            to: user.email,
            subject: 'Ton code de connexion MangaTracker',
            text: `Ton code 2FA : ${code}`,
        });

        return { message: 'Code 2FA envoyé par email' };
    }

    async verify2fa(email: string, code: string) {
        const user = await this.prisma.user.findUnique({ where: { email }});
        if (!user) throw new BadRequestException('Utilisateur introuvable');

        if (!user.twoFACode || !user.twoFAExpires || user.twoFAExpires < new Date())
            throw new BadRequestException('Code expiré');
        if (user.twoFACode !== code) throw new BadRequestException('Code invalide');

        await this.prisma.user.update({
            where: { id: user.id },
            data: { twoFACode: null, twoFAExpires: null },
        });

        const token = this.jwt.sign({ sub: user.id, role: user.role });

        return { accessToken: token };
    }
}
