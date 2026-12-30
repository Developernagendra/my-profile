import { ApiError } from "../utils/ApiError.js";

export const validate = (schema, target = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[target]);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return next(new ApiError(400, "Validation failed", errors));
  }
  req[target] = result.data;
  next();
};
