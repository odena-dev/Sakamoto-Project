# Sakamoto — Product Requirements Document

**Version:** 1.1 | **Baseline:** 2026-12-07  
**Source:** Sakamoto_PRD_V1.1.pdf (3 pages). Markdown conversion; content and section numbers retained.

## 01 Product overview
Sakamoto is a fictional Japanese restaurant website originally built and deployed for a frontend course defence. V1 extends the existing React application into a functional full-stack food ordering system for a backend course defence and developer portfolio. It mimics a real restaurant, but uses test payments and simulated physical delivery.

## 02 Product objectives
Enable customers to browse dishes, authenticate, place and pay for orders, receive receipts and follow fulfilment. Give administrators a practical way to maintain the menu and manage paid orders. Preserve the established customer-facing visual design.

## 03 Users and responsibilities
| Role | Responsibilities |
|---|---|
| Consumer | Browse and search dishes without signing in; manage a cart; sign in before checkout; pay, manage profile and retrieve their own orders. |
| Administrator | Maintain food items, categories, images, prices and availability; review order, delivery and payment details; advance paid order fulfilment. |

## 04 Scope and boundaries
| In scope | Out of scope |
|---|---|
| Customer accounts, menu, cart, checkout, Orders, verified test payments and transactional email. | Live payments, physical delivery integration, driver accounts and live location tracking. |
| Admin menu CRUD, image uploads and order management. | Kitchen/cashier displays, Seiri integration, functional cancellations/refunds and a Settings page. |

Sakamoto and Seiri remain independent, with separate backends and data. The administrator handles simulated restaurant fulfilment; no dedicated operations interface is required.

V1.1 synchronizes payment states, cart merging, order transitions, notifications, cancellation exclusions and menu deletion across the PRD, VDB and TDD.

## 05 Catalogue and cart
Retain menu browsing, search, category filters, food details and quantity controls. Replace hardcoded food data with database-backed records; unavailable or removed dishes cannot be ordered. Guests retain their cart in browser storage; signed-in users have an account-backed cart across devices.

On sign-in, merge guest and account quantities by dish ID once, revalidate against the current menu, refresh prices and exclude unavailable or removed items. Notify the customer of changes and save the merged cart to the account. Preserve the cart through authentication and unsuccessful payments.

## 06 Authentication and profile
Support email/password registration and Google sign-in. DEC-044 (2026-12-07) requires verified email before checkout; unverified users may still browse and manage their cart. Browsing and cart actions remain public; checkout requires authentication and resumes after sign-in. The account menu shows Profile, Orders and sign out; no Settings page. Customers can view and edit name and contact details; email remains tied to verified identity. Payment references and receipts are visible through Orders, never raw card details or CVVs.

## 07 Checkout and payment
Collect full name, email, phone, street address, city or town, Nigerian state or the Federal Capital Territory, and optional delivery instructions. Keep NGN, a provisional ₦2,000 delivery fee and 30–45 minute estimate as demo defaults. Show the itemized total before redirecting to Paystack test checkout.

Create a pending order before payment. Only server-verified successful payment marks it paid and starts fulfilment at Confirmed. Pending or failed payment never shows a success confirmation; allow verification or safe retry without losing the cart. Clear purchased items only after verified success.

## 08 Confirmation, Orders and email
After verified payment, show the reference, itemized charges, delivery details and current status. Orders lists current and past purchases with payment status and fulfilment progress; pending/failed attempts may be resumed from their detail view. Send a matching itemized receipt when paid, a dispatch email when Out for delivery and a delivery email when Delivered.

No customer cancellation or refund workflow in V1. Omit the cancellation control rather than presenting a non-functional button.

## 09 Administration
The protected `/admin` area is part of the same website. Admins can create, view, edit and remove dishes, including image uploads. Removal deactivates a menu item instead of deleting its history; preserve item name, price and quantity snapshots on orders. Admins can view orders, customer contacts, delivery details, items, totals and payment status.

**Fulfilment:** Confirmed → Preparing → Out for delivery → Delivered.

Only paid orders enter fulfilment. Admins advance one step at a time; no backward or arbitrary transitions. Payment status is separate (pending, paid, failed); unpaid orders have no fulfilment status. Customers see updates in Orders.

## 10 Acceptance criteria
| Area | Pass condition |
|---|---|
| Customer journey | Both sign-in methods work; guest/account cart merges once, persists across devices and reports changed prices or unavailable dishes. |
| Payment & receipt | Pending order exists before payment; verified amount, currency and reference yield one paid order and receipt. Pending/failed payments preserve the cart and allow safe retry. |
| Administration | Admin-only menu CRUD and image upload; removed dishes disappear from catalogue but past orders remain intact. Paid orders advance through allowed statuses only. |
| Delivery & deployment | Orders shows current status; receipt, dispatch and delivery emails are triggered once per event. Customers cannot access other accounts or admin APIs. Frontend and API deploy on Vercel with Atlas persistence. |

## 11 Baseline and references
Existing: six pages, 16 static dishes, six categories, local cart and simulated checkout. Planned: accounts, admin, database, verified test payments and email. See [VDB](VDB.md) and [TDD](TDD.md) V1.1 for design and implementation details.

- Repository: https://github.com/odena-dev/Sakamoto-Project
- Live frontend: https://sakomoto-project-niit.vercel.app/
