export class ValidationError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export namespace InputValidation {
  export function requireVisibleText(value: string, fieldName: string): string {
    const normalizedValue = value.trim().replace(/\s+/g, " ");

    if (normalizedValue.length === 0) {
      throw new ValidationError(`${fieldName} must contain visible characters.`);
    }

    return normalizedValue;
  }

  export function requireNumber(value: string, fieldName: string): number {
    const normalizedValue = requireVisibleText(value, fieldName);
    const parsedValue = Number(normalizedValue);

    if (!Number.isFinite(parsedValue)) {
      throw new ValidationError(`${fieldName} must be a valid number.`);
    }

    return parsedValue;
  }
}
