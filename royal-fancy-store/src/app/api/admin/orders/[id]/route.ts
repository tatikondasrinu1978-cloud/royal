import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { sendCustomerStatusEmail } from "@/lib/server/email";
import { isAdminAuthenticated } from "@/lib/server/auth";
import { orderStatuses } from "@/lib/constants";
import { Order } from "@/lib/types";

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { status } = await request.json();
  if (!orderStatuses.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Firebase Admin is not configured" }, { status: 503 });
  const ref = db.collection("orders").doc(params.id);
  await ref.set({ status, updatedAt: new Date().toISOString() }, { merge: true });
  const updated = await ref.get();
  const order = updated.data() as Order;
  const email = await sendCustomerStatusEmail(order);
  const whatsappUrl = `https://wa.me/91${order.customer.mobile.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(`Royal Fancy Store order update\n\nOrder ID: ${order.id}\nStatus: ${order.status}`)}`;
  return NextResponse.json({ order, email, whatsappUrl });
}
