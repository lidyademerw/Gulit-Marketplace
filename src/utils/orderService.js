import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";

/**
 * Fetches all orders for a given user along with nested order items and product details.
 * @param {string} userId
 * @returns {Promise<{ orders: Array, error: Error | null }>}
 */
export async function getUserOrders(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { orders: [], error: null };
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*, products(*))")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user orders:", error.message);
    return { orders: [], error };
  }

  return { orders: data || [], error: null };
}
