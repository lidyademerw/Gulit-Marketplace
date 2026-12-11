import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";

export const PLATFORM_FEE_RATE = 0.05; // 5% marketplace fee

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

/**
 * Queries order_items for products belonging to the logged-in seller
 * where the parent order's status is Paid.
 * @param {string} sellerId
 * @returns {Promise<{ sales: Array, error: Error | null }>}
 */
export async function getSellerSales(sellerId) {
  if (!isSupabaseConfigured || !supabase || !sellerId) {
    return { sales: [], error: null };
  }

  const { data, error } = await supabase
    .from("order_items")
    .select(
      `
      id,
      quantity,
      price_at_purchase,
      is_shipped,
      product_id,
      products!inner (
        id,
        name,
        image_url,
        seller_id
      ),
      orders!inner (
        id,
        status,
        buyer_email,
        user_id,
        tx_ref,
        created_at
      )
    `
    )
    .eq("products.seller_id", sellerId)
    .ilike("orders.status", "paid");

  if (error) {
    console.error("Error fetching seller sales:", error.message);
    return { sales: [], error };
  }

  const sorted = [...(data || [])].sort(
    (a, b) =>
      new Date(b.orders?.created_at || 0) - new Date(a.orders?.created_at || 0)
  );

  return { sales: sorted, error: null };
}

/**
 * Counts how many products a seller has uploaded.
 * @param {string} sellerId
 * @returns {Promise<number>}
 */
export async function getSellerProductCount(sellerId) {
  if (!isSupabaseConfigured || !supabase || !sellerId) {
    return 0;
  }

  const { count, error } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("seller_id", sellerId);

  if (error) {
    console.error("Error counting seller products:", error.message);
    return 0;
  }

  return count || 0;
}

/**
 * Toggles the is_shipped flag on an order_items row.
 * @param {string} orderItemId
 * @param {boolean} nextIsShipped
 * @returns {Promise<{ data: object | null, error: Error | null }>}
 */
export async function toggleOrderItemShipped(orderItemId, nextIsShipped) {
  if (!isSupabaseConfigured || !supabase || !orderItemId) {
    return { data: null, error: new Error("Missing order item ID or Supabase client") };
  }

  const { data, error } = await supabase
    .from("order_items")
    .update({ is_shipped: Boolean(nextIsShipped) })
    .eq("id", orderItemId)
    .select("id, is_shipped")
    .single();

  if (error) {
    console.error("Error updating shipment status:", error.message);
    return { data: null, error };
  }

  return { data, error: null };
}
