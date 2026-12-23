export const safeNext = (next?: string | string[]) => (typeof next === "string" && /^\/[a-z]+$/.test(next) ? next : undefined);
