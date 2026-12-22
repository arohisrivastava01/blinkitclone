# Blinkit Quick-Commerce Clone

A responsive, front-end quick-commerce experience inspired by Blinkit, built with plain HTML, CSS, and JavaScript.

## Features

- Sticky delivery header with location selection and address lookup
- Live product search, category filters, sorting, and product details
- Responsive grocery catalog with quantity controls and a slide-out cart
- Coupon and bill calculations, with cart/location persistence in local storage
- Checkout, order history, and animated order tracking
- Mobile-friendly promotional content and multi-column footer

## Branding

The supplied Blinkit logo is stored at `assets/images/blinkit-logo.png` and is used in the header, footer, and site favicon. The logo keeps its square aspect ratio and scales for tablet and mobile layouts.

## Run locally

Open `index.html` in a modern browser. No build step, framework, package installation, or external stylesheet is required.

Use a local static server if you prefer a URL-based development workflow:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Demo behavior

Login and checkout use local demo interactions; no real authentication, payment, or delivery service is connected. Cart, location, and coupon details are stored in the browser's local storage.

### Demo coupons

- `BLINKIT50` gives ₹50 off orders with a ₹299 item subtotal.
- `FIRST10` gives 10% off the item subtotal.
