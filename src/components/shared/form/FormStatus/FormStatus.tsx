type FormStatusProps = {
  message?: string;
  tone?: "success" | "error";
  id?: string;
};

export function FormStatus({ message, tone = "error", id }: FormStatusProps) {
  if (!message) return null;
  const success = tone === "success";
  return (
    <p
      id={id}
      className={`rounded-lg border p-3 text-sm ${success ? "border-green-200 bg-green-50 text-green-800" : "border-red-200 bg-red-50 text-red-800"}`}
      role={success ? "status" : "alert"}
    >
      {message}
    </p>
  );
}
