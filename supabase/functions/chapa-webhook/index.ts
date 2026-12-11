import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, chapa-signature, x-chapa-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

async function verifyHmacSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): Promise<boolean> {
  if (!signatureHeader) return false;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(webhookSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const computedHex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return computedHex.toLowerCase() === signatureHeader.trim().toLowerCase();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed. Use POST." }, 405);
  }

  try {
    const chapaSecretKey = Deno.env.get("CHAPA_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const chapaWebhookSecret = Deno.env.get("CHAPA_WEBHOOK_SECRET");

    if (!chapaSecretKey) {
      return jsonResponse(
        { error: "Server misconfiguration: CHAPA_SECRET_KEY is not set." },
        500
      );
    }

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return jsonResponse(
        { error: "Server misconfiguration: Supabase service credentials missing." },
        500
      );
    }

    const rawBody = await req.text();

    if (chapaWebhookSecret) {
      const signature =
        req.headers.get("chapa-signature") ||
        req.headers.get("x-chapa-signature");
      const validSignature = await verifyHmacSignature(
        rawBody,
        signature,
        chapaWebhookSecret
      );
      if (!validSignature) {
        return jsonResponse({ error: "Invalid webhook signature." }, 401);
      }
    }

    let payload: Record<string, unknown> = {};
    if (rawBody.trim().length > 0) {
      try {
        payload = JSON.parse(rawBody);
      } catch {
        return jsonResponse({ error: "Invalid JSON payload." }, 400);
      }
    }

    const url = new URL(req.url);
    const txRef = String(
      payload.tx_ref ||
        payload.trx_ref ||
        payload.reference ||
        url.searchParams.get("tx_ref") ||
        url.searchParams.get("trx_ref") ||
        ""
    ).trim();

    if (!txRef) {
      return jsonResponse(
        { error: "Missing transaction reference (tx_ref / trx_ref)." },
        400
      );
    }

    // Verify transaction directly with Chapa API using Secret Key
    const verifyRes = await fetch(
      `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${chapaSecretKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const verifyJson = await verifyRes.json();

    if (!verifyRes.ok) {
      console.error("Chapa verify API error:", verifyJson);
      return jsonResponse(
        {
          error: "Failed to verify transaction with Chapa.",
          details: verifyJson,
        },
        502
      );
    }

    const isVerifiedSuccess =
      String(verifyJson?.status || "").toLowerCase() === "success" &&
      String(verifyJson?.data?.status || "").toLowerCase() === "success";

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { data: order, error: fetchOrderError } = await supabaseAdmin
      .from("orders")
      .select("id, total_amount, status, tx_ref")
      .eq("tx_ref", txRef)
      .maybeSingle();

    if (fetchOrderError) {
      console.error("Database lookup error:", fetchOrderError.message);
      return jsonResponse({ error: "Database lookup failed." }, 500);
    }

    if (!order) {
      return jsonResponse({ error: `Order not found for tx_ref: ${txRef}` }, 404);
    }

    if (!isVerifiedSuccess) {
      if (String(order.status || "").toLowerCase() !== "paid") {
        await supabaseAdmin
          .from("orders")
          .update({ status: "failed" })
          .eq("id", order.id);
      }
      return jsonResponse({
        received: true,
        verified: false,
        tx_ref: txRef,
        status: verifyJson?.data?.status || verifyJson?.status || "failed",
      });
    }

    const paidAmount = Number(verifyJson?.data?.amount ?? 0);
    const expectedAmount = Number(order.total_amount ?? 0);
    const paidCurrency = String(verifyJson?.data?.currency || "").toUpperCase();

    if (
      !Number.isFinite(paidAmount) ||
      paidAmount < expectedAmount ||
      (paidCurrency && paidCurrency !== "ETB")
    ) {
      console.error("Amount or currency mismatch:", {
        txRef,
        paidAmount,
        expectedAmount,
        paidCurrency,
      });
      return jsonResponse(
        { error: "Verified payment amount or currency mismatch." },
        400
      );
    }

    const { error: updateOrderError } = await supabaseAdmin
      .from("orders")
      .update({ status: "Paid" })
      .eq("id", order.id);

    if (updateOrderError) {
      console.error("Failed to update order status:", updateOrderError.message);
      return jsonResponse({ error: "Failed to update order status." }, 500);
    }

    const { error: updateItemsError } = await supabaseAdmin
      .from("order_items")
      .update({ status: "Confirmed" })
      .eq("order_id", order.id);

    if (updateItemsError) {
      console.error("Failed to update order items:", updateItemsError.message);
      return jsonResponse(
        { error: "Failed to update order_items status." },
        500
      );
    }

    return jsonResponse({
      received: true,
      verified: true,
      tx_ref: txRef,
      order_id: order.id,
      order_status: "Paid",
      items_status: "Confirmed",
    });
  } catch (err) {
    console.error("Unexpected webhook error:", err);
    return jsonResponse({ error: "Internal server error." }, 500);
  }
});
