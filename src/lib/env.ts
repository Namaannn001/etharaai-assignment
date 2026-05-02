type RequiredEnvName = "MONGODB_URI" | "JWT_SECRET";

export function getEnv(name: RequiredEnvName): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}
