export type ValidationRule = {
  required?: boolean;
  maxLength?: number;
  customValidationFunc?: (value: string) => string | null | Promise<string | null>;
};

export async function validate<T extends object>(
  data: T,
  rules: Partial<Record<keyof T, ValidationRule>>
): Promise<Partial<Record<keyof T, string>>> {
  const errors: Partial<Record<keyof T, string>> = {};

  for (const field of Object.keys(rules) as (keyof T)[]) {
    const rule = rules[field];
    if (!rule) {
      continue;
    }

    const value = String(data[field] ?? '').trim();
    const fieldName = String(field);

    if (rule.required && !value) {
      const fieldLabel = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
      errors[field] = `${fieldLabel} is required!`;
      continue;
    }

    if (rule.maxLength !== undefined && value.length > rule.maxLength) {
      errors[field] = `Use ${rule.maxLength} characters or fewer for the ${fieldName}`;
      continue;
    }

    if (value && rule.customValidationFunc) {
      const error = await rule.customValidationFunc(value);
      if (error) {
        errors[field] = error;
      }
    }
  }

  return errors;
}
