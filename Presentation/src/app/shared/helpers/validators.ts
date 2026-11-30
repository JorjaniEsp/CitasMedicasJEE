import { RootFieldContext, SchemaPath, validate } from '@angular/forms/signals';

export function matchesPattern(
    field: SchemaPath<string>,
    pattern: RegExp,
    message: string,
    optional = false,
    ) {
    return validate(field, (context: RootFieldContext<string>): { kind: string; message: string } | null => {
        const value = context.value();
        return (optional && !value) || pattern.test(value)
        ? null
        : { kind: 'pattern', message };
    });
}