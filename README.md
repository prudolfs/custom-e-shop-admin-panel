![E-Shop Demo](e-shop.gif)

# 🛍️ Custom E-Shop Admin Panel (Lerna Monorepo)



A fully custom admin panel for managing an online shop — originally built in **2020** for a kids clothing store. Open-sourced as an educational reference for building your own e-commerce back office instead of using Shopify.

This repository is a **Lerna monorepo** using **Yarn v1 (classic)** workspaces. It contains the core parts of a custom admin + API stack:

- `packages/server` — Express + MongoDB backend API
- `packages/admin` — React-based admin dashboard UI
- `packages/core` — Shared modules (models, utilities)

---

## 🚀 Features

- Product management (create, edit, delete, images, pricing)
- Inventory tracking and stock management
- Order management with status updates
- Stripe payment integration (checkout & webhooks)
- JWT-based authentication for API routes

---

## 🛠 Tech Stack

- **Frontend:** React (admin)
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Payments:** Stripe
- **Auth:** JWT
- **Monorepo tooling:** Lerna + Yarn v1 workspaces

---

## 📦 Installation (single copy/paste)

```bash
# clone the repo
git clone https://github.com/YOUR_USERNAME/custom-eshop-admin.git
cd custom-eshop-admin

# install dependencies (Yarn v1)
yarn install

yarn lerna bootstrap
```

> If `yarn lerna bootstrap` doesn't work in your setup, try installing lerna globally (`yarn global add lerna`) or run `npx lerna bootstrap`.

---

## ▶️ Development (copy/paste)

```bash
# start the backend (from root)
yarn workspace server start

# start the admin frontend (from root)
yarn workspace admin start

# optional: run a script across all workspaces (if configured)
yarn workspaces run start
```

---

## ⚙️ Environment variables

Create a `.env` file inside `packages/server` with at least the following:

```text
MONGO_URI=your_mongodb_connection_string
STRIPE_SECRET_KEY=sk_test_...
JWT_SECRET=supersecretkey
NODE_ENV=development
PORT=4000
```

If you use Stripe webhooks in development, add the webhook secret as well and configure your webhook forwarding tool (Stripe CLI or ngrok).

---

## 📂 Project structure

```
custom-eshop-admin/
├── packages/
│   ├── admin/      # React admin dashboard
│   ├── server/     # Express API backend
│   └── core/       # Shared modules & utilities
├── lerna.json
├── package.json
├── e-shop.gif      # demo GIF (you said you created this)
└── README.md
```

---

## ⚠️ Notes & Compatibility

- The project was originally implemented in **2020** and targets the ecosystem state at that time (Yarn v1 + Lerna). Some packages or configs may need updates before production use.
- Code is intended for **education & inspiration**. Review dependencies, update security-sensitive packages, and test thoroughly before using in production.

---

## Contributing

Contributions are welcome. Typical workflow for contributors:

```bash
# fork + clone
# create a feature branch
# make changes in the appropriate package (packages/admin or packages/server)
# open a PR against main
```

Please add a short description to PRs and reference any breaking changes.

---

## 📜 License

This project is released under the **MIT License**. See `LICENSE` for details.

---

## 💡 Why open source this?

This repo demonstrates a fully custom admin panel implementation (data models, APIs, admin UI, and payment flow). It's useful for developers who want full control over their e-commerce stack and prefer not to rely on SaaS platforms like Shopify.

---