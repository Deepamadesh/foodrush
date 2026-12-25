# FoodRush REST API Documentation

Base URL: `http://localhost:5000/api`

All responses follow the envelope:
```json
{ "success": true, "message": "OK", "data": {} }
```

## Endpoints

| Prefix | Auth | Purpose |
|---|---|---|
| `GET /health` | Public | Service & Supabase/Razorpay config status |
| `POST /auth/register`, `login`, `forgot-password`, `GET /auth/me` | Mixed | Supabase Auth + DB role profile |
| `PATCH /users/me` | Bearer | Update user profile & dietary preferences |
| `GET/POST/DELETE /addresses` | Bearer | Manage customer addresses |
| `GET/POST/PATCH /restaurants` | Mixed | Discovery + owner/admin management |
| `GET /categories` | Public | Restaurant food categories |
| `GET/POST/PATCH/DELETE /food` | Mixed | Dish discovery + restaurant menu CRUD |
| `GET/POST/PATCH/DELETE /cart` | Customer | Server-validated cart operations |
| `GET/POST /orders`, `PATCH /orders/:id/status` | Bearer | Server-side checkout & order status workflow |
| `GET /order-tracking/:orderId` | Scoped | Live order timeline & rider coordinates |
| `PATCH /delivery/availability`, `GET /requests`, `POST /assignments/:orderId/accept`, `PATCH /status`, `POST /location`, `GET /earnings` | Delivery Partner | Full atomic delivery workflow |
| `GET/POST /reviews`, `GET/POST /favorites/toggle` | Mixed | Reviews & wishlist |
| `GET/POST /coupons` | Mixed | Offer discovery & coupon management |
| `POST /payments/initiate/:orderId`, `POST /payments/webhook` | Bearer / HMAC | Razorpay-ready payment boundary |
| `GET /notifications`, `PATCH /:id/read`, `POST /read-all` | Bearer | Notification center |
| `GET /loyalty` | Bearer | Points, membership tier & history |
| `POST /group-orders`, `POST /join/:code`, `POST /:id/items` | Bearer | Collaborative group orders |
| `GET/POST /support` | Bearer | Customer support tickets |
| `POST /rushbot/recommend` | Public | Rule-based live catalog recommendations |
| `POST /uploads/image` | Bearer | Validated Supabase Storage image uploads |
| `GET /analytics/restaurant/:id` | Owner/Admin | Real order/revenue analytics |
| `GET /admin/stats`, `GET /admin/users`, `PATCH /admin/users/:id/status`, `PATCH /admin/restaurants/:id/approval`, `GET /admin/audit-logs` | Super Admin | Platform control & audit log |
