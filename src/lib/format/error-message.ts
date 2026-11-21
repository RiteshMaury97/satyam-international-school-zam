export type FriendlyError = { title: string; description: string };

function errorText(error: unknown): string {
  if (typeof error === "string") return error.trim();
  if (error instanceof Error) return error.message.trim();
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = error.message;
    return typeof message === "string" ? message.trim() : "";
  }
  return "";
}

export function getErrorMessage(error: unknown): FriendlyError {
  const message = errorText(error);
  const lower = message.toLowerCase();
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
      ? error.status
      : undefined;

  if (
    status === 401 ||
    /session expired|sign in again|unauthorized/.test(lower)
  ) {
    return {
      title: "Session expired",
      description: "Sign in again, then retry your action.",
    };
  }
  if (
    status === 403 ||
    /permission denied|not authorized|forbidden/.test(lower)
  ) {
    return {
      title: "Access denied",
      description:
        "Your account does not have permission for this action. Contact an administrator if you need access.",
    };
  }
  if (/network|fetch failed|failed to fetch|internet|connection/.test(lower)) {
    return {
      title: "Network error",
      description: "Check your internet connection and try again.",
    };
  }
  if (/email.*invalid|invalid.*email/.test(lower)) {
    return {
      title: "Invalid email",
      description: "Enter a valid email address and try again.",
    };
  }
  if (/password.*short|password.*length|weak password/.test(lower)) {
    return {
      title: "Password too short",
      description: "Choose a longer password that meets the requirements.",
    };
  }
  if (/required|provide|enter|select/.test(lower)) {
    return {
      title: "Check required information",
      description: message || "Complete the required fields and try again.",
    };
  }
  if (status && status >= 500) {
    return {
      title: "Service unavailable",
      description:
        "The service could not complete your request. Try again in a moment.",
    };
  }
  if (status === 429) {
    return {
      title: "Too many attempts",
      description: "Wait a moment before trying again.",
    };
  }
  return {
    title: "Something went wrong",
    description:
      message ||
      "We could not complete your request. Check your information and try again.",
  };
}
