# Tap2Connect Product Requirements

## Product

Tap2Connect is a multi-purpose digital profile and workspace platform. Its hospitality workspace turns the platform into an operating system for cafes and restaurants: owners and staff manage the venue, menu, tables, orders, bills, inventory, employees, customer engagement, and reporting from one dashboard.

The product must remain useful for a small cafe with all-rounder staff and for a larger venue with separated roles and permissions.

## Users

- Platform administrators: manage organizations, access, support, and platform operations.
- Cafe owners and managers: configure the venue and oversee daily operations.
- Receptionists: monitor tables, reservations/visits where available, customer requests, and operational status.
- Waiters: take customer orders, place waiter-created orders, manage tables, and record special requests.
- Chefs/kitchen staff: receive and update kitchen orders.
- Cashiers: manage bills, payments, and receipts.
- Inventory managers: maintain stock, movements, and menu recipes.
- Customers: view public cafe profiles, browse menus, order from a table, call a waiter, leave feedback, and join rewards where enabled.

## Hospitality modules

The hospitality workspace includes:

- Overview: sales, orders, tables, open bills, alerts, and quick actions.
- Profile: venue identity, logo, cover image, contact details, links, and opening hours.
- Menu: categories, items, images, prices, availability, variants, and menu ordering.
- Ordering: QR/table orders, waiter-created orders, quantities, special requests, table sessions, and order status.
- Bills: open/paid bills, payments, adjustments, receipts, and PDF/print workflows.
- Inventory: stock items, movements, low-stock alerts, recipes, and menu ingredients.
- Employees: employee records and profile details.
- Staff access: login accounts, roles, module permissions, activation, and password reset.
- Members/rewards: customer profiles, memberships, points, and reward transactions.
- Feedback: public customer feedback and venue review management.
- Analytics: operational events, sales/order trends, and venue reporting.
- Kitchen display: incoming, preparing, ready, and completed orders with refresh/notification behavior.
- Settings: venue settings, notifications, workspace controls, permissions, and account actions.

## Core requirements

1. Preserve tenant isolation: users must only see organizations and venue data they are authorized to access.
2. Support both QR/customer ordering and waiter-created orders.
3. Allow additional orders from an existing table session to be merged correctly.
4. Make order status visible to front-of-house and kitchen staff without requiring constant manual refresh.
5. Keep employee records separate from, but linkable to, dashboard login accounts. Removing access must not delete employee history.
6. Support role-based access plus per-employee module permissions for all-rounder teams.
7. Keep tax/VAT presentation clear and avoid duplicate or empty tax inputs when prices already include tax.
8. Make profile, menu, ordering, bills, and kitchen flows usable on mobile.
9. Provide clear loading, empty, success, retry, and error states.
10. Preserve recoverability for destructive actions where practical, including undo/recovery for employee and inventory operations.

## Experience principles

- Clear before clever: use short labels and avoid unnecessary descriptions.
- Real data first: show uploaded profile/menu images instead of initials or placeholders when available.
- Fast operations: preserve the app shell during navigation and avoid full-page loaders for ordinary module changes.
- Safe actions: confirm payments, order submission, table release, deletion, and permission changes.
- Accessible by default: use readable type, sufficient contrast, keyboard support, and touch targets suitable for mobile.

## Success criteria

- Staff can complete common order, kitchen, table, bill, and inventory tasks without training-heavy instructions.
- Owners can understand venue status from Overview and Analytics.
- A venue can add an employee, link staff access, assign modules, and reset access without duplicating records.
- Public customers can browse the menu and submit an order from a table on a phone.
- Frontend navigation remains responsive and does not show a stale-version loader during normal use.
