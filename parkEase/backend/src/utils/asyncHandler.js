// Wrap an async controller/middleware so rejected promises are forwarded
// to Express's centralized error handler instead of needing try/catch
// boilerplate in every controller.
export default function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
