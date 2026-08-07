import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
} from 'class-validator';

export function IsFutureDate(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isFutureDate',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown, _args: ValidationArguments) {
          if (value === undefined || value === null) return true;
          const date = new Date(value as string);
          if (isNaN(date.getTime())) return false;
          return date.getTime() > Date.now();
        },
        defaultMessage(_args: ValidationArguments) {
          return 'dueDate must be a future date';
        },
      },
    });
  };
}
