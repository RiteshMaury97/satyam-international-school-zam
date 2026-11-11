import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ValidationApiError = {
  ok: false;
  message: string;
  errors: Record<string, string>;
};

export function zodFieldErrors(error: ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length ? issue.path.map(String).join(".") : "_form";
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}

export function validationErrorResponse(
  error: ZodError,
  message = "Please correct the highlighted fields.",
  status: 400 | 422 = 422,
) {
  const body: ValidationApiError = {
    ok: false,
    message,
    errors: zodFieldErrors(error),
  };
  return NextResponse.json(body, { status });
}

export function safeServerErrorResponse(
  message = "The request could not be completed.",
) {
  return NextResponse.json({ ok: false, message }, { status: 500 });
}
