import { createClient, type User } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = "admin" | "formateur";

export function getUserRole(user: User | null | undefined): UserRole {
  // Le rôle est lu depuis app_metadata (modifiable uniquement côté serveur
  // avec la clé service_role), jamais depuis user_metadata qui est modifiable
  // par l'utilisateur lui-même via supabase.auth.updateUser().
  return user?.app_metadata?.role === "admin" ? "admin" : "formateur";
}
