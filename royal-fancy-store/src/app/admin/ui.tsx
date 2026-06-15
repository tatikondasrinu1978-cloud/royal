"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, Boxes, IndianRupee, PackagePlus, ShoppingBag, Users } from "lucide-react";
import { toast } from "sonner";
import { categories, products as sampleProducts } from "@/lib/sample-data";
import { orderStatuses } from "@/lib/constants";
import { Order, Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type StatsResponse = {
  stats: Record<string, number>;
  orders: Order[];
  customers: any[];
  firebaseConfigured: boolean;
};

const emptyProduct: Product = {
  id: "",
  name: "",
  description: "",
  images: [],
  category: categories[0],
  price: 0,
  discountPrice: 0,
  stock: 0,
  sku: "",
  rating: 5,
  reviewsCount: 0,
  status: "Active",
  popularity: 0,
  featured: false,
  bestSeller: false,
  newArrival: true,
  createdAt: new Date().toISOString()
};

export function AdminDashboard() {
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState<StatsResponse | null>(null);
  const [adminProducts, setAdminProducts] = useState<Product[]>(sampleProducts);
  const [product, setProduct] = useState<Product>(emptyProduct);

  async function load() {
    const [statsRes, productsRes] = await Promise.all([fetch("/api/admin/stats"), fetch("/api/admin/products")]);
    if (statsRes.ok) setData(await statsRes.json());
    const productJson = await productsRes.json();
    setAdminProducts(productJson.products?.length ? productJson.products : sampleProducts);
  }

  useEffect(() => {
    load();
  }, []);

  const stats = data?.stats;
  const cards = useMemo(
    () => [
      { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingBag },
      { label: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: IndianRupee },
      { label: "Total Customers", value: stats?.totalCustomers || 0, icon: Users },
      { label: "Total Products", value: stats?.totalProducts || adminProducts.length, icon: Boxes },
      { label: "Pending Orders", value: stats?.pendingOrders || 0, icon: BarChart3 },
      { label: "Shipped Orders", value: stats?.shippedOrders || 0, icon: BarChart3 },
      { label: "Delivered Orders", value: stats?.deliveredOrders || 0, icon: BarChart3 },
      { label: "Cancelled Orders", value: stats?.cancelledOrders || 0, icon: BarChart3 }
    ],
    [stats, adminProducts.length]
  );

  async function saveProduct(event: React.FormEvent) {
    event.preventDefault();
    const finalProduct = { ...product, id: product.id || product.sku.toLowerCase().replaceAll(" ", "-"), images: product.images.filter(Boolean), createdAt: product.createdAt || new Date().toISOString() };
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalProduct)
    });
    if (!response.ok) {
      toast.error((await response.json()).error || "Could not save product");
      return;
    }
    toast.success("Product saved");
    setProduct(emptyProduct);
    load();
  }

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;
    const form = new FormData();
    Array.from(files).forEach((file) => form.append("images", file));
    const response = await fetch("/api/admin/uploads", { method: "POST", body: form });
    const json = await response.json();
    if (!response.ok) {
      toast.error(json.error || "Image upload failed");
      return;
    }
    setProduct((current) => ({ ...current, images: [...current.images, ...json.urls] }));
    toast.success("Images uploaded");
  }

  async function updateStatus(order: Order, status: string) {
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    const json = await response.json();
    if (!response.ok) {
      toast.error(json.error || "Status update failed");
      return;
    }
    toast.success("Order status updated");
    window.open(json.whatsappUrl, "_blank", "noopener,noreferrer");
    load();
  }

  async function deleteProduct(id: string) {
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      toast.error((await response.json()).error || "Could not delete product");
      return;
    }
    toast.success("Product deleted");
    load();
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">Royal Fancy Store Admin</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Orders, inventory, customers, categories, and product management.</p>
        </div>
        <button className="btn-secondary" onClick={() => fetch("/api/admin/logout", { method: "POST" }).then(() => location.assign("/admin/login"))}>Logout</button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {["dashboard", "orders", "products", "customers", "categories"].map((item) => (
          <button key={item} onClick={() => setTab(item)} className={tab === item ? "btn-primary" : "btn-secondary"}>
            {item[0].toUpperCase() + item.slice(1)}
          </button>
        ))}
      </div>

      {data && !data.firebaseConfigured && (
        <div className="panel mt-5 border-coral p-4 text-sm text-coral">Firebase Admin environment variables are required for live orders, customers, and product writes.</div>
      )}

      {tab === "dashboard" && (
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="panel p-5">
              <card.icon className="text-royal-600" />
              <p className="mt-4 text-sm text-slate-500">{card.label}</p>
              <p className="mt-1 text-2xl font-black">{card.value}</p>
            </div>
          ))}
        </section>
      )}

      {tab === "orders" && (
        <section className="mt-6 grid gap-4">
          {(data?.orders || []).map((order) => (
            <div key={order.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-black">{order.id}</h2>
                  <p className="text-sm">{order.customer.fullName} · {order.customer.mobile}</p>
                  <p className="text-sm text-slate-500">{order.customer.address}, {order.customer.city}, {order.customer.state} - {order.customer.pincode}</p>
                </div>
                <div className="text-right font-black">{formatCurrency(order.total)}</div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {orderStatuses.map((status) => (
                  <button key={status} onClick={() => updateStatus(order, status)} className={order.status === status ? "btn-primary py-2" : "btn-secondary py-2"}>
                    {status}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!data?.orders?.length && <div className="panel p-8 text-center">No live orders yet.</div>}
        </section>
      )}

      {tab === "products" && (
        <section className="mt-6 grid gap-6 lg:grid-cols-[420px_1fr]">
          <form onSubmit={saveProduct} className="panel grid h-max gap-3 p-5">
            <h2 className="flex items-center gap-2 text-xl font-black"><PackagePlus /> Add / Edit Product</h2>
            <input className="input" placeholder="Product Name" value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value })} required />
            <textarea className="input" placeholder="Description" value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value })} required />
            <input className="input" placeholder="SKU Number" value={product.sku} onChange={(e) => setProduct({ ...product, sku: e.target.value })} required />
            <select className="input" value={product.category} onChange={(e) => setProduct({ ...product, category: e.target.value })}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" type="number" placeholder="Price" value={product.price || ""} onChange={(e) => setProduct({ ...product, price: Number(e.target.value) })} required />
              <input className="input" type="number" placeholder="Discount Price" value={product.discountPrice || ""} onChange={(e) => setProduct({ ...product, discountPrice: Number(e.target.value) })} required />
              <input className="input" type="number" placeholder="Stock Quantity" value={product.stock || ""} onChange={(e) => setProduct({ ...product, stock: Number(e.target.value) })} required />
              <select className="input" value={product.status} onChange={(e) => setProduct({ ...product, status: e.target.value as Product["status"] })}>
                <option>Active</option><option>Draft</option><option>Out of Stock</option>
              </select>
            </div>
            <textarea className="input" placeholder="Product Image URLs, one per line" value={product.images.join("\n")} onChange={(e) => setProduct({ ...product, images: e.target.value.split("\n") })} required />
            <input className="input" type="file" multiple accept="image/*" onChange={(event) => uploadImages(event.target.files)} />
            <div className="grid gap-2 text-sm font-semibold">
              <label><input type="checkbox" checked={product.featured} onChange={(e) => setProduct({ ...product, featured: e.target.checked })} /> Featured</label>
              <label><input type="checkbox" checked={product.bestSeller} onChange={(e) => setProduct({ ...product, bestSeller: e.target.checked })} /> Best Seller</label>
              <label><input type="checkbox" checked={product.newArrival} onChange={(e) => setProduct({ ...product, newArrival: e.target.checked })} /> New Arrival</label>
            </div>
            <button className="btn-primary">Save Product</button>
          </form>
          <div className="grid gap-3">
            {adminProducts.map((item) => (
              <div key={item.id} className="panel flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <h3 className="font-black">{item.name}</h3>
                  <p className="text-sm text-slate-500">{item.sku} · Stock {item.stock} · {formatCurrency(item.discountPrice)}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary py-2" onClick={() => setProduct(item)}>Edit</button>
                  <button className="btn-secondary py-2 text-coral" onClick={() => deleteProduct(item.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "customers" && (
        <section className="mt-6 grid gap-3">
          {(data?.customers || []).map((customer) => (
            <div key={customer.id} className="panel p-4">
              <h3 className="font-black">{customer.fullName || customer.id}</h3>
              <p className="text-sm text-slate-500">{customer.email} · {customer.mobile}</p>
            </div>
          ))}
          {!data?.customers?.length && <div className="panel p-8 text-center">No live customers yet.</div>}
        </section>
      )}

      {tab === "categories" && (
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => <div key={category} className="panel p-5 font-black">{category}</div>)}
        </section>
      )}
    </div>
  );
}
