import { PartialType, OmitType } from '@nestjs/mapped-types';
import { IsISO8601, IsOptional } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';

// dueDate's future-date rule only applies on creation; updates accept any valid ISO date
// (e.g. clearing overdue status), so it's redeclared here without IsFutureDate.
export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['dueDate'] as const),
) {
  @IsOptional()
  @IsISO8601({}, { message: 'dueDate must be a valid ISO 8601 date' })
  dueDate?: string;
}
