import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Firebase Admin is not configured. Order tracking is available after Firebase setup." }, { status: 503 });
  const snap = await db.collection("orders").doc(params.id).get();
  if (!snap.exists) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ order: snap.data() });
}
