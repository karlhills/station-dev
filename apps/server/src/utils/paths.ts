import path from 'node:path';

export function resolveProfilePath(inputPath: string) {
  if (path.isAbsolute(inputPath)) {
    return inputPath;
  }
  return path.resolve(process.cwd(), inputPath);
}
