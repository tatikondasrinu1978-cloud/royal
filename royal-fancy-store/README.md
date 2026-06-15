# Royal Fancy Store

Production-ready Next.js e-commerce website for Royal Fancy Store, Vykuntapuram, Sri Ram Nagar, Chirala, Andhra Pradesh.

## Included

- Customer storefront: home, categories, product listing, product details, cart, checkout, order success, tracking, wishlist, profile, login, registration, forgot password, order history, contact, about, privacy policy, and terms.
- Admin dashboard at `/admin` with the provided credentials, metrics, product management, inventory updates, order management, customer view, and categories.
- Firebase Authentication, Firestore collections, Firebase Storage-ready product images, Nodemailer email notifications, WhatsApp order messages, Razorpay UPI order creation, COD, QR/UPI payment mode support, SEO metadata, dark mode, and responsive UI.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in real Firebase, SMTP, Razorpay, session secret, and UPI values.

3. Seed initial catalog data into Firestore:

   ```bash
   npm run seed
   ```

4. Run locally:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3000`.

## Admin

- URL: `/admin`
- Username: `admin`
- Password: `RoyalFancyStore@2026`

For production, keep the same values in environment variables only if that password remains acceptable. Set `ADMIN_SESSION_SECRET` to a long random value.

## Firebase Collections

The app reads/writes the required collections:

- `users`
- `products`
- `categories`
- `orders`
- `payments`
- `reviews`
- `wishlist`
- `cart`

Product images are uploaded through the admin dashboard to Firebase Storage under `product-images`, and the admin form also accepts multiple image URLs for externally hosted catalog media.

## Notifications

Checkout creates the exact WhatsApp order message and opens it to `9290042172`. It also sends the admin email with subject `New Order Received - Royal Fancy Store` when SMTP is configured. Admin order status changes send a customer email and open a WhatsApp notification to the customer.
