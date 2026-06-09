# NATURE MART - PROJECT REPORT

## SECTION 1: PROJECT DOCUMENTATION

### 1.1 Introduction

NATURE MART is a full-stack e-commerce web application designed to digitize a modern grocery store. The platform allows customers to browse products, manage carts, place orders, and pay online or via cash on delivery. It includes an admin dashboard for product, user, and order management.

Technology stack:

- Backend: Express.js
- Database: MongoDB Atlas
- Frontend: HTML, CSS, JavaScript

### 1.2 Objectives

- Build a real-world e-commerce platform for grocery products
- Simplify online ordering for customers
- Provide an admin system for inventory and order control
- Integrate modern capabilities such as payment gateway and chatbot support

### 1.3 Key Functionalities

User side:

- Registration and login
- Product browsing with search and category filters
- Add to cart and wishlist
- Checkout and order placement
- Razorpay or COD payment
- Order tracking from dashboard

Admin side:

- Product add/edit/delete
- Order status management
- User list and dashboard insights
- Sales and inventory overview

Payment system:

- Razorpay integration
- Secure payment verification
- COD option

Chatbot:

- FAQ guidance
- Basic website assistance

Maps integration:

- Embedded store location map for easy navigation

### 1.4 Modules of the System

1. Authentication Module: JWT-based signup/login and protected routes
2. Product Module: Category-based grocery products with variants
3. Cart Module: Cart add/update/remove flow
4. Order Module: Order placement and status tracking
5. Payment Module: Razorpay order creation and verification
6. Admin Module: Dashboard analytics and operations control
7. Review Module: Product ratings and comments
8. Notification-ready Module: Structure supports email alert extension

### 1.5 Grocery Categories

- Fruits
- Vegetables
- Grains
- Dairy
- Spices
- Snacks
- Beverages
- Everyday Needs

### 1.6 Advantages

- Easy and time-saving online shopping
- Improved business reach beyond local market
- Better order visibility and tracking
- Streamlined inventory and product management

### 1.7 Future Scope

- AI recommendation engine
- Dedicated mobile app
- WhatsApp order notifications
- Voice-assisted shopping

## SECTION 2: SYSTEM ARCHITECTURE AND ER DIAGRAM

### 2.1 Overall Architecture

Type: Client-Server architecture

Flow:

- User -> Frontend (HTML/CSS/JS)
- Frontend -> Backend API (Express)
- Backend -> Database (MongoDB Atlas)

### 2.2 Main Entities

- User
- Product
- Cart
- Order
- Review

Relationships:

- User places many Orders
- User writes many Reviews
- Order contains many Products
- Product has many Reviews

### 2.3 User Model

- user_id (PK)
- name
- email
- password
- role
- createdAt

### 2.4 Product Model

- product_id (PK)
- name
- description
- price
- category
- stock
- sizes[]
- colors[]
- images[]

### 2.5 Order Model

- order_id (PK)
- user_id (FK)
- orderItems[]
- totalPrice
- paymentMethod
- paymentStatus
- status
- createdAt

### 2.6 Review Model

- review_id (PK)
- user_id (FK)
- product_id (FK)
- rating
- comment

### 2.7 Cart Model

- user_id (FK)
- items[]
  - product_id (FK)
  - quantity

### 2.8 Combined ER Relationship

```mermaid
flowchart LR
  %% Entity nodes
  USER[USER]
  PRODUCT[PRODUCT]
  ORDER[ORDER]
  CART[CART]
  REVIEW[REVIEW]
  COUPON[COUPON]

  %% Relationship nodes (diamond style)
  PLACES{Places}
  CONTAINS{Contains}
  WRITES{Writes}
  HAS_REVIEW{Has}
  OWNS{Owns}
  HAS_ITEMS{Has_Items}
  APPLIED_TO{Applied_To}

  %% USER attributes (oval style)
  U_ID([id PK])
  U_NAME([name])
  U_EMAIL([email UK])
  U_PASSWORD([password])
  U_ROLE([role])

  %% PRODUCT attributes
  P_ID([id PK])
  P_NAME([name])
  P_DESC([description])
  P_PRICE([price])
  P_CATEGORY([category])
  P_STOCK([stock])

  %% ORDER attributes
  O_ID([id PK])
  O_USER([userId FK])
  O_TOTAL([totalPrice])
  O_PAY_METHOD([paymentMethod])
  O_PAY_STATUS([paymentStatus])
  O_STATUS([status])

  %% CART attributes
  C_ID([id PK])
  C_USER([userId FK UK])

  %% REVIEW attributes
  R_ID([id PK])
  R_USER([userId FK])
  R_PRODUCT([productId FK])
  R_RATING([rating])
  R_COMMENT([comment])

  %% COUPON attributes
  CP_ID([id PK])
  CP_CODE([code UK])
  CP_TYPE([discountType])
  CP_VALUE([discountValue])
  CP_ACTIVE([isActive])

  %% Entity-relationship links
  USER --- PLACES --- ORDER
  ORDER --- CONTAINS --- PRODUCT
  USER --- WRITES --- REVIEW
  PRODUCT --- HAS_REVIEW --- REVIEW
  USER --- OWNS --- CART
  CART --- HAS_ITEMS --- PRODUCT
  COUPON --- APPLIED_TO --- ORDER

  %% Entity-attribute links
  USER --- U_ID
  USER --- U_NAME
  USER --- U_EMAIL
  USER --- U_PASSWORD
  USER --- U_ROLE

  PRODUCT --- P_ID
  PRODUCT --- P_NAME
  PRODUCT --- P_DESC
  PRODUCT --- P_PRICE
  PRODUCT --- P_CATEGORY
  PRODUCT --- P_STOCK

  ORDER --- O_ID
  ORDER --- O_USER
  ORDER --- O_TOTAL
  ORDER --- O_PAY_METHOD
  ORDER --- O_PAY_STATUS
  ORDER --- O_STATUS

  CART --- C_ID
  CART --- C_USER

  REVIEW --- R_ID
  REVIEW --- R_USER
  REVIEW --- R_PRODUCT
  REVIEW --- R_RATING
  REVIEW --- R_COMMENT

  COUPON --- CP_ID
  COUPON --- CP_CODE
  COUPON --- CP_TYPE
  COUPON --- CP_VALUE
  COUPON --- CP_ACTIVE

  %% Styling close to classic ER look
  classDef entity fill:#f6fff6,stroke:#2e7d32,stroke-width:2px,color:#1b5e20;
  classDef relation fill:#ffffff,stroke:#2e7d32,stroke-width:1.8px,color:#1b5e20;
  classDef attr fill:#ffffff,stroke:#607d8b,stroke-width:1.2px,color:#263238;

  class USER,PRODUCT,ORDER,CART,REVIEW,COUPON entity;
  class PLACES,CONTAINS,WRITES,HAS_REVIEW,OWNS,HAS_ITEMS,APPLIED_TO relation;
  class U_ID,U_NAME,U_EMAIL,U_PASSWORD,U_ROLE,P_ID,P_NAME,P_DESC,P_PRICE,P_CATEGORY,P_STOCK,O_ID,O_USER,O_TOTAL,O_PAY_METHOD,O_PAY_STATUS,O_STATUS,C_ID,C_USER,R_ID,R_USER,R_PRODUCT,R_RATING,R_COMMENT,CP_ID,CP_CODE,CP_TYPE,CP_VALUE,CP_ACTIVE attr;
```

### 2.9 Data Flow

1. User logs in
2. User browses products
3. User adds items to cart
4. User completes checkout
5. Payment is processed (Razorpay/COD)
6. Admin monitors and updates order status

## SECTION 3: OUTPUT SCREENSHOTS

Include screenshots of:

1. Home Page
2. Login/Signup Page
3. Product Details Page
4. Cart Page
5. Payment Page
6. User Dashboard
7. Admin Dashboard
8. Product Management Page
9. Order Management Page

## CONCLUSION

The NATURE MART project demonstrates a practical, full-stack e-commerce solution for grocery retail. It includes complete user and admin workflows, secure authentication, payment integration capability, and a scalable backend architecture suitable for real deployment and future growth.
