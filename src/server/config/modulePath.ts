import { isAbsolute, relative, resolve } from "node:path";

export function resolveConfiguredModulePath(value: string, variableName: string): string {
  const trimmed = value.trim();
  if (!trimmed) throw new Error(`${variableName} cannot be empty.`);
  if (isAbsolute(trimmed)) return trimmed;

  const projectRoot = process.cwd();
  const resolved = resolve(projectRoot, trimmed);
  const rel = relative(projectRoot, resolved);
  if (!rel || rel === "." || rel.startsWith("..") || isAbsolute(rel)) {
    throw new Error(`${variableName} project-relative path must stay inside the project root.`);
  }
  return resolved;
}

export function isSafeConfiguredModulePath(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (isAbsolute(trimmed)) return true;
  try {
    const projectRoot = process.cwd();
    const resolved = resolve(projectRoot, trimmed);
    const rel = relative(projectRoot, resolved);
    return Boolean(rel) && rel !== "." && !rel.startsWith("..") && !isAbsolute(rel);
  } catch {
    return false;
  }
}
