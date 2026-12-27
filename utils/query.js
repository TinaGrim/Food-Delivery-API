import { httpError } from "./httpError.js";
export const parseBoolean = (value, name) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw httpError(400, `Invalid ${name}`)
}
export const parseSort = (value, allowed, fallback) => {
  if (value === undefined || value === '') return fallback;
  if(!allowed.includes(value)) throw httpError(400, 'Invalid sort')
  const descending = value.startsWith('-')
  const field = descending ? value.slice(1) : value;
  return {[field]: descending ? -1: 1}
}