import { createClient } from "@supabase/supabase-js";
import { config } from "./config.js";

export const isSupabaseConfigured = config.supabase.isConfigured;

export const supabase = isSupabaseConfigured
  ? createClient(config.supabase.url, config.supabase.anonKey)
  : null;
