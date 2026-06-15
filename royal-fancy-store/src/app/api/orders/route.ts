import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { sendAdminOrderEmail } from "@/lib/server/email";
import { store } from "@/lib/constants";
import { CartItem, Customer, PaymentMethod, Order } from "@/lib/types";
import { buildWhatsAppOrderMessage, calculateTotals, createOrderId } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customer: Customer;
      items: CartItem[];
      couponCode?: string;
      paymentMethod: PaymentMethod;
    };
    if (!body.customer?.fullName || !body.customer?.mobile || !body.items?.length) {
      return NextResponse.json({ error: "Customer details and products are required" }, { status: 400 });
    }
    const totals = calculateTotals(body.items, body.couponCode);
    const order: Order = {
      id: createOrderId(),
      customer: body.customer,
      items: body.items,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryFee: totals.deliveryFee,
      total: totals.total,
      couponCode: body.couponCode,
      paymentMethod: body.paymentMethod,
      paymentStatus: body.paymentMethod === "Cash On Delivery" ? "Pending" : "Pending",
      status: "Pending",
      createdAt: new Date().toISOString()
    };

    const db = getAdminDb();
    if (db) {
      await db.collection("orders").doc(order.id).set(order);
      await db.collection("users").doc(order.customer.email).set(
        {
          fullName: order.customer.fullName,
          email: order.customer.email,
          mobile: order.customer.mobile,
          address: order.customer,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      );
      await Promise.all(
        order.items.map((item) =>
          db.collection("products").doc(item.id).set({ stock: Math.max(item.stock - item.quantity, 0), updatedAt: new Date().toISOString() }, { merge: true })
        )
      );
    }

    const email = await sendAdminOrderEmail(order);
    const whatsappText = buildWhatsAppOrderMessage(order);
    const number = process.env.STORE_WHATSAPP_NUMBER || store.whatsapp;
    const whatsappUrl = `https://wa.me/${number}?text=${encodeURIComponent(whatsappText)}`;
    return NextResponse.json({ order, email, whatsappUrl });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Order failed" }, { status: 500 });
  }
}
