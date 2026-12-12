import { supabase, isSupabaseConfigured } from "../lib/supabaseClient.js";

export const PLATFORM_FEE_RATE = 0.05; // 5% marketplace fee

/**
 * Fetches all orders for a given user along with nested order items and product details.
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
      status,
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
 * Fetches all products uploaded by a specific seller.
 */
export async function getSellerProducts(sellerId) {
  if (!isSupabaseConfigured || !supabase || !sellerId) {
    return { products: [], error: null };
  }

  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, category, image_url, description, created_at")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching seller products:", error.message);
    return { products: [], error };
  }

  return { products: data || [], error: null };
}

/**
 * Updates a seller's own product fields (enforcing seller_id match).
 */
export async function updateSellerProduct(productId, updates) {
  if (!isSupabaseConfigured || !supabase || !productId) {
    return { data: null, error: new Error("Missing product ID") };
  }

  const { data: userData } = await supabase.auth.getUser();
  const sellerId = userData?.user?.id;
  if (!sellerId) {
    return {
      data: null,
      error: new Error("You must be signed in to edit a listing."),
    };
  }

  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", productId)
    .eq("seller_id", sellerId)
    .select("id, name, price, category, description")
    .single();

  if (error) {
    console.error("Error updating product:", error.message);
    return { data: null, error };
  }

  return { data, error: null };
}

function extractProductImageStoragePath(imageUrl) {
  const url = String(imageUrl || "").trim();
  if (!url) return null;

  const marker = "/storage/v1/object/public/product-images/";
  const idx = url.indexOf(marker);
  if (idx === -1) return null;

  const rawPath = url.slice(idx + marker.length).split("?")[0];
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

/**
 * Deletes a seller's own product (enforcing seller_id match) and removes
 * its image from the product-images Storage bucket when applicable.
 */
export async function deleteProduct(productId) {
  if (!isSupabaseConfigured || !supabase || !productId) {
    return { error: new Error("Missing product ID") };
  }

  const { data: userData } = await supabase.auth.getUser();
  const sellerId = userData?.user?.id;
  if (!sellerId) {
    return { error: new Error("You must be signed in to delete a listing.") };
  }

  const { data: existingProduct } = await supabase
    .from("products")
    .select("id, image_url, seller_id")
    .eq("id", productId)
    .eq("seller_id", sellerId)
    .maybeSingle();

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("seller_id", sellerId);

  if (error) {
    console.error("Error deleting product:", error.message);
    return { error };
  }

  const storagePath = extractProductImageStoragePath(existingProduct?.image_url);
  if (storagePath) {
    const { error: storageError } = await supabase.storage
      .from("product-images")
      .remove([storagePath]);
    if (storageError) {
      console.warn(
        "Product deleted, but storage image cleanup failed:",
        storageError.message
      );
    }
  }

  return { error: null };
}

/**
 * Backwards-compatible alias for deleteProduct.
 */
export const deleteSellerProduct = deleteProduct;

/**
 * Counts how many products a seller has uploaded.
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
 */
export async function toggleOrderItemShipped(orderItemId, nextIsShipped) {
  if (!isSupabaseConfigured || !supabase || !orderItemId) {
    return { data: null, error: new Error("Missing order item ID or Supabase client") };
  }

  const { data: userData } = await supabase.auth.getUser();
  const sellerId = userData?.user?.id;
  if (!sellerId) {
    return {
      data: null,
      error: new Error("You must be signed in to update shipment status."),
    };
  }

  const { data: ownedItem, error: ownershipError } = await supabase
    .from("order_items")
    .select("id, product_id, products!inner(seller_id)")
    .eq("id", orderItemId)
    .eq("products.seller_id", sellerId)
    .maybeSingle();

  if (ownershipError || !ownedItem) {
    return {
      data: null,
      error: new Error("Unauthorized: you can only update shipments for your own products."),
    };
  }

  const { data, error } = await supabase
    .from("order_items")
    .update({ is_shipped: Boolean(nextIsShipped) })
    .eq("id", orderItemId)
    .eq("product_id", ownedItem.product_id)
    .select("id, is_shipped")
    .single();

  if (error) {
    console.error("Error updating shipment status:", error.message);
    return { data: null, error };
  }

  return { data, error: null };
}

/**
 * Fetches saved/wishlisted products for a user.
 */
export async function getSavedItems(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { items: [], error: null };
  }

  const { data, error } = await supabase
    .from("saved_items")
    .select("id, product_id, created_at, products(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    // Gracefully handle environments where saved_items table hasn't been created yet
    return { items: [], error };
  }

  return { items: data || [], error: null };
}

/**
 * Toggles saving or unsaving a product for the logged-in user.
 */
export async function toggleSavedItem(userId, productId) {
  if (!isSupabaseConfigured || !supabase || !userId || !productId) {
    return { saved: false, error: new Error("Not authenticated or missing product") };
  }

  const { data: userData } = await supabase.auth.getUser();
  const activeUserId = userData?.user?.id;
  if (!activeUserId || activeUserId !== userId) {
    return { saved: false, error: new Error("Unauthorized saved-item action") };
  }

  const { data: existing } = await supabase
    .from("saved_items")
    .select("id")
    .eq("user_id", activeUserId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await supabase
      .from("saved_items")
      .delete()
      .eq("id", existing.id)
      .eq("user_id", activeUserId);
    return { saved: false, error };
  }

  const { error } = await supabase
    .from("saved_items")
    .insert([{ user_id: activeUserId, product_id: productId }]);
  return { saved: !error, error };
}
