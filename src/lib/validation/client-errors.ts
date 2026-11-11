export type ApiValidationFailure = {
  ok?: false;
  message?: string;
  errors?: Record<string, string>;
};

export async function readValidationFailure(
  response: Response,
): Promise<ApiValidationFailure> {
  try {
    const body: unknown = await response.json();
    if (!body || typeof body !== "object")
      return { message: "The request could not be completed." };
    const record = body as Record<string, unknown>;
    const rawErrors = record.errors;
    const errors: Record<string, string> = {};
    if (
      rawErrors &&
      typeof rawErrors === "object" &&
      !Array.isArray(rawErrors)
    ) {
      for (const [key, value] of Object.entries(rawErrors))
        if (typeof value === "string") errors[key] = value;
    }
    return {
      message:
        typeof record.message === "string"
          ? record.message
          : typeof record.error === "string"
            ? record.error
            : "The request could not be completed.",
      errors,
    };
  } catch {
    return { message: "The request could not be completed." };
  }
}
