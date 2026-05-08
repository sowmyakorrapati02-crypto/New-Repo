const REQUIRED_SUPABASE_VARS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

export function getMissingSupabaseEnvVars() {
  return REQUIRED_SUPABASE_VARS.filter((key) => !process.env[key]);
}

export function hasSupabaseClientEnv() {
  return getMissingSupabaseEnvVars().length === 0;
}
