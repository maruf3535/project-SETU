// An error the client may see. `code` is stable, so the frontend can translate it.
export class ApiError extends Error {
  constructor(statusCode, code, message, extra = {}) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.extra = extra
  }
}
