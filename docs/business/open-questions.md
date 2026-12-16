# Business decisions required

These items must be supplied or approved by CANAVEDA before the related feature can go
live. Until then, the code must use configuration and adapters, not invented values.

| Area             | Decision required                                                                | Blocks               |
| ---------------- | -------------------------------------------------------------------------------- | -------------------- |
| Currency         | Primary currency (NPR or another), display locale and accepted currencies        | Cart, checkout       |
| Tax              | Tax registration status, rates and whether prices include tax                    | Checkout, invoices   |
| Payments         | Provider, merchant account, keys, webhook secret and refund process              | Live payment         |
| Cash on delivery | Whether COD is offered, for which zones, and who confirms it                     | Checkout             |
| Shipping         | Zones, rates, free-shipping threshold, carriers, tracking and delivery estimates | Checkout, orders     |
| Legal entity     | Registered name, registration number, address, support email and phone           | Footer, policies     |
| Policies         | Approved shipping, return, refund, privacy and terms text                        | Storefront, checkout |
| Products         | Approved catalogue, prices, variants, stock and product photography              | Storefront           |
| Regulated goods  | Legal approval and THC limits for hemp-derived products                          | Product publishing   |
| Admin bootstrap  | Named first super administrator and a secure way to deliver the invitation       | Administration       |
| Email            | Provider, sending domain, from address and support inbox                         | Auth, notifications  |
| Domain           | Production domain and preview domain strategy                                    | SEO, auth cookies    |
| Analytics        | Umami approval, cookie/consent requirements and retention                        | Analytics            |
| Company history  | Verified About content, dates, facilities and certifications                     | About, materials     |
| Catalogue policy | Whether browsing stays public; guest checkout is not part of the initial scope   | Access mode          |

## Rules already fixed

- Customers must authenticate before adding items to an account cart and checking out.
- Public product pages remain indexable by default.
- Payment success is never inferred from a browser redirect alone.
- No product is published as legally approved until the company confirms it.
- The store must not present planned facilities or products as operational.
