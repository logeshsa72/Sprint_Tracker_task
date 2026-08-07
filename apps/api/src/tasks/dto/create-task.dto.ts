import {
  IsEnum,
  IsISO8601,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Priority, TaskStatus } from '../../common/enums';
import { IsFutureDate } from '../../common/validators/is-future-date.validator';

export class CreateTaskDto {
  @IsString()
  @MaxLength(150, { message: 'title must not exceed 150 characters' })
  title!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'description must not exceed 500 characters' })
  description?: string;

  @IsOptional()
  @IsEnum(TaskStatus, { message: 'status must be a valid TaskStatus value' })
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(Priority, { message: 'priority must be a valid Priority value' })
  priority?: Priority;

  @IsOptional()
  @IsMongoId({ message: 'assigneeId must be a valid MongoDB ObjectId' })
  assigneeId?: string;

  @IsOptional()
  @IsISO8601({}, { message: 'dueDate must be a valid ISO 8601 date' })
  @IsFutureDate({ message: 'dueDate must be a future date on creation' })
  dueDate?: string;
}
