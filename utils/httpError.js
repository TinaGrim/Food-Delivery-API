export const httpError = (status, message) => {
  const error = new Error(message);
  return error;
}