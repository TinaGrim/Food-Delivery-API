import { httpError } from "./httpError.js";
export const parsePagination = (query) => {
  let page = 1;
  let limit = 10;

  if (query.page !== undefined) {
    page = Number(query.page);
    if (!Number.isInteger(page) || page < 1) {
      throw httpError(400, "Page must be a positive integer");
    }
  }
  if (query.limit !== undefined) {
    limit = Number(query.limit);
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw httpError(400, "limit must be between 1 and 100");
    }
  }
  return { page, limit };
};
export const paginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
