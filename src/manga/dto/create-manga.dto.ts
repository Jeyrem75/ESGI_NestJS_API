import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Status, Type } from "generated/prisma/enums";

export class CreateMangaDto {
    @ApiProperty()
    @IsString()
    title: string;

    @ApiPropertyOptional({ enum: Type })
    @IsEnum(Type)
    @IsOptional()
    type?: Type;

    @ApiPropertyOptional({ enum: Status })
    @IsEnum(Status)
    @IsOptional()
    status?: Status;

    @ApiPropertyOptional()
    @IsInt()
    @Min(1)
    @Max(10)
    @IsOptional()
    score?: number;

    @ApiPropertyOptional()
    @IsInt()
    @Min(0)
    @IsOptional()
    progressCount?: number;
}