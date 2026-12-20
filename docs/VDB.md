# Sakamoto — Visual Design Brief

**Version:** 1.1 | **Baseline:** 2026-12-07  
**Source:** Sakamoto_Visual_Design_Brief_V1.1.pdf (2 pages). Markdown conversion; content and section numbers retained.

## 01 Brand identity
Sakamoto presents an elegant Japanese dining experience through warm neutral surfaces, high-contrast dark navigation and restrained crimson accents. Extend the established visual system to account and admin screens rather than redesigning the existing website.

![Existing Sakamoto logo reconstruction](assets/sakamoto-logo.png)

Existing navbar logo: white kanji mark on crimson, uppercase SAKAMOTO wordmark and “Japanese Kitchen & Dining” descriptor. The lockup shown is a source-based reconstruction with a fallback serif font.

## 02 Colour palette
| Colour | Hex |
|---|---|
| Crimson | `#C8102E` |
| Charcoal | `#121212` |
| Warm sand | `#FAF7F2` |
| White | `#FFFFFF` |
| Border | `#E8E2D8` |

Crimson identifies primary actions and selected states. Charcoal anchors navigation and headings; warm sand and white create readable surfaces. Border colour separates cards, fields and rows. Pair status colours with text or icons.

## 03 Typography and components
| Element | Existing visual system |
|---|---|
| Headings & wordmark | Cinzel with serif fallback; preserve the display hierarchy. |
| Body & controls | Plus Jakarta Sans with system sans-serif fallback; readable prices, labels and compact forms. |
| Components | 4 / 8 / 12 px corner radii; subtle borders, restrained shadows, responsive layout and crimson primary buttons. |

Sources: `frontend/src/index.css` and `frontend/src/components/Navbar.jsx` (paths updated by DEC-041). The favicon appears to be a Vite asset; a brand favicon is an optional cleanup. This baseline brief claims no live visual testing or new high-fidelity designs; subsequent verification is recorded in PROGRESS.

## 04 Screen inventory
| Status / role | Screen | Purpose |
|---|---|---|
| Existing / public | Home; Menu; Food Details | Discover, search/filter, view dishes and choose quantity. |
| Existing / customer | Cart; Checkout; Confirmation | Review cart, enter delivery details, handle payment and show verified confirmation. |
| New / customer | Register; Login; Profile | Branded forms, Google sign-in and contact details. |
| New / customer | Orders; Order Detail | Current/past orders, receipts, payment and fulfilment status; resume unpaid attempts. |
| New / admin | Menu List; Add/Edit Dish | Manage items, images, prices, availability and removal. |
| New / admin | Orders List; Order Detail | Review details and advance paid order status. |

## 05 Core user flows
**Customer:** Menu / dish → Cart → Sign in → Checkout → Paystack → Confirmation.

Payment branch: After Paystack, show verification/loading or pending state until confirmed. Failed or abandoned payment returns to checkout with cart retained and retry available. Only verified success opens Confirmation and sends receipt.

Returning customer: Account menu → Profile or Orders → Order Detail. Show payment state separately from fulfilment: Confirmed → Preparing → Out for delivery → Delivered. Receipt, dispatch and delivery emails mirror these events. No Settings page.

Administrator: Sign in → `/admin` → Menu or Orders → edit/deactivate dish or advance paid order to next status.

## 06 Interaction guidance
Keep current header, menu cards and checkout layout. In Delivery Destination, show an unselected state dropdown and a city or town text field (DEC-051). Display cart merge adjustments (removed items, changed prices) before payment. Use loading, error and empty states; preserve inputs where possible. Clearly label test payments; omit cancellation/refund controls. Admin tables adapt to mobile.

Screen inventory and states are planned, not completed wireframes. See [PRD](PRD.md) and [TDD](TDD.md) V1.1 for shared rules.
