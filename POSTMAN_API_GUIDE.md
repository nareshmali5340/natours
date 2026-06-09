# NATURE MART Postman API Guide

Base URL:

`http://localhost:5000/api`

## Postman me kaunsa link dena hai

- API Base URL: `http://localhost:5000/api`
- Health check URL: `http://localhost:5000/api/health`

Postman Environment banake variable set karo:

- Variable name: `baseUrl`
- Initial value: `http://localhost:5000/api`

Phir request URL me is format me use karo:

- `{{baseUrl}}/auth/login`
- `{{baseUrl}}/cart`
- `{{baseUrl}}/orders`
- `{{baseUrl}}/orders/my`

## 1) Login first

Method: `POST`

URL:

`{{baseUrl}}/auth/login`

Body -> raw -> JSON:

```json
{
  "email": "admin@gehlot.com",
  "password": "Admin@123"
}
```

Copy the `token` from the response and use it in the next requests.

Postman auto-token setup (recommended):

1. Login request ke `Tests` tab me ye script add karo:

```javascript
const data = pm.response.json();
pm.environment.set("token", data.token);
```

2. Protected requests me manual token paste mat karo.
3. `Authorization` tab -> `Bearer Token` select karo.
4. Token field me sirf `{{token}}` likho.

Note:

- Agar `Bearer Token` type select kiya hai to token field me `Bearer` mat likho.
- Token field me galat format ka example: `Bearer {{token}}` (ye wrong hai).
- Sahi format: `{{token}}`.

## 2) Add item to cart

Method: `POST`

URL:

`{{baseUrl}}/cart`

Headers:

`Authorization: Bearer your_token_here`

Body -> raw -> JSON:

```json
{
  "productId": "69e25d18f326dc899523c5c4",
  "quantity": 1,
  "size": "150 g"
}
```

## 3) Check cart

Method: `GET`

URL:

`{{baseUrl}}/cart`

Headers:

`Authorization: Bearer your_token_here`

## 3.1) Delete one cart item

Method: `DELETE`

URL:

`{{baseUrl}}/cart/:productId`

Example:

`{{baseUrl}}/cart/69e25d18f326dc899523c5c4`

Headers:

`Authorization: Bearer your_token_here`

Use this when you want to remove only one product from cart.

## 3.2) Clear full cart

Method: `DELETE`

URL:

`{{baseUrl}}/cart`

Headers:

`Authorization: Bearer your_token_here`

Use this when you want to delete all cart items at once.

## 4) Create order

Method: `POST`

URL:

`{{baseUrl}}/orders`

Headers:

`Authorization: Bearer your_token_here`

Body -> raw -> JSON:

```json
{
  "shippingAddress": {
    "fullName": "Naresh",
    "phone": "9876543210",
    "addressLine": "Main Road",
    "city": "Jaipur",
    "state": "Rajasthan",
    "pincode": "302001"
  },
  "paymentMethod": "COD"
}
```

Important:

- `Create order` ke liye method `POST` hi rakho.
- `GET {{baseUrl}}/orders` admin-only endpoint hai (normal user ke liye nahi).
- `Get my orders` ke liye `GET {{baseUrl}}/orders/my` use karo.
- `GET` request me body mat bhejo.

## 5) Get my orders

Method: `GET`

URL:

`{{baseUrl}}/orders/my`

Headers:

`Authorization: Bearer your_token_here`

## 6) Delete my orders

Method: `DELETE`

URL:

`{{baseUrl}}/orders/my`

Headers:

`Authorization: Bearer your_token_here`

Important:

- Ye route admin-only hai.
- Normal user isse delete nahi kar sakta.
- Agar aap apna cart delete karna chahte ho to upar wala `DELETE /cart/:productId` ya `DELETE /cart` use karo.

## Common mistakes

- Always select Body -> raw -> JSON in Postman.
- `Authorization` must be exactly `Bearer <token>`.
- Create cart item first, then create order.
- If `Cart is empty` appears, the cart does not contain any item yet.
- If `Unauthorized. Token missing.` appears, the auth header is missing.
- If `Invalid or expired token` appears, login dobara karke fresh token copy karo.
- GET request me body bhejne ki zarurat nahi hoti.

## Quick test flow

1. Login
2. Copy token
3. Add product to cart
4. Check cart
5    . Create order