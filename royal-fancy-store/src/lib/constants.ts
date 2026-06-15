export const store = {
  name: "Royal Fancy Store",
  phone: "+91 9290042172",
  whatsapp: "919290042172",
  email: "tatikondasatyasai2008@gmail.com",
  address: "Vykuntapuram, Sri Ram Nagar, Chirala, Andhra Pradesh, India",
  city: "Chirala",
  state: "Andhra Pradesh"
};

export const orderStatuses = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled"
] as const;

export const paymentMethods = ["UPI", "QR Code", "Cash On Delivery"] as const;
