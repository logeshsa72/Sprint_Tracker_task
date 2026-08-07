import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @MaxLength(120, { message: 'name must not exceed 120 characters' })
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;
}
