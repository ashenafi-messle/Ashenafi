export class AppError extends Error {
  constructor(message, status = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export function normalizeError(err) {
  if (err instanceof AppError) {
    return { status: err.status, message: err.message, code: err.code };
  }
  if (err?.code === "P2002") {
    return { status: 409, message: "A record with that unique value already exists.", code: "CONFLICT" };
  }
  if (err?.code === "P2025") {
    return { status: 404, message: "Record not found.", code: "NOT_FOUND" };
  }
  return {
    status: err?.status || 500,
    message: err?.message || "Unexpected server error.",
    code: "INTERNAL_ERROR",
  };
}
