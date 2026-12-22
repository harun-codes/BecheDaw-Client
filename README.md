# Bechedaw – Community Marketplace Platform

Bechedaw is a modern, responsive community marketplace platform that allows users to discover, buy, and sell pre-owned products. The platform encourages sustainable shopping by giving used products a second life.

The platform provides dedicated buyer, seller, and admin dashboards. Buyers can explore products and manage purchases, sellers can manage their listings and sales, while administrators can manage users, sellers, products, orders, reviews, and transactions.

Bechedaw also includes an AI-powered shopping assistant that helps users discover relevant products through natural language conversations.

## Live Website

Visit Bechedaw - https://bechedaw-woad.vercel.app

Backend API - https://bechedaw-server1.onrender.com

## Features

### Buyer Features

- Browse all available product listings.
- Explore featured products.
- Search products by name.
- Filter products by category, price, and location.
- View detailed product information.
- View seller information.
- Save products to a wishlist.
- Remove products from the wishlist.
- View recently viewed products.
- Purchase available products.
- Manage shipping information.
- Pay for products using Stripe Checkout.
- Track order and delivery status.
- Confirm product delivery.
- Submit product reviews and ratings.
- View purchase and payment history.
- Apply to become a seller.
- Manage personal profile information.

### Seller Features

- Dedicated seller dashboard with business statistics.
- View seller application status.
- Create new product listings after approval.
- Update existing product listings.
- Delete product listings.
- Manage product availability.
- Monitor listing approval status.
- View sales and order information.
- Update order shipping status.
- Monitor sales performance.
- View personal purchases.
- View payment history.
- Manage seller profile information.

### Admin Features

- Dedicated admin dashboard with marketplace statistics.
- View and manage registered users.
- Ban and unban user accounts.
- Review seller applications.
- Approve or reject seller applications.
- Manage seller account status.
- Add, update, and delete product categories.
- Manage product listings.
- Approve or reject product listings.
- Manage featured products.
- Monitor marketplace orders.
- Manage payment transactions.
- Manage refunds.
- Moderate product reviews and ratings.
- Manage administrator profile information.

### AI Shopping Assistant

- AI-powered product recommendations.
- Natural language product searching.
- Bengali and English language support.
- Banglish shopping query support.
- Budget-based product recommendations.
- Category-based product discovery.
- Location-based product searching.
- Context-aware follow-up conversations.
- Interactive product recommendation cards.
- Conversation history management.
- Google Gemini API integration.

### Authentication & Security

- Secure authentication using Better Auth.
- Email and password authentication.
- Buyer and seller registration.
- Role-based dashboard access.
- Protected buyer, seller, and admin routes.
- JWT-based API authentication.
- Session management.
- Server-side authorization.
- Banned-user access restrictions.
- Seller approval-based access control.

### Payment Integration

- Stripe Checkout integration.
- Payment verification.
- Stripe webhook support.
- Payment status management.
- Transaction history management.
- Refund management.
- Order and payment synchronization.

### Additional Features

- Fully responsive design.
- Dynamic product listings.
- Recently viewed products.
- Product sharing through Facebook and WhatsApp.
- Copy product link functionality.
- Wishlist count synchronization.
- Notification system.
- Responsive dashboard navigation.
- Scroll-to-top navigation.
- Toast notifications for success and error feedback.
- Confirmation modals.
- Loading states and skeleton loaders.
- Form validation.
- Custom 404 page.
- Unauthorized access page.
- Reusable UI components.

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React
- Framer Motion
- Better Auth

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- REST API
- JWT Authentication

### Integrations

- Stripe
- Google Gemini API
- Better Auth

### Deployment

- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

## Installation & Setup

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Client Repository

git clone https://github.com/harun-codes/BecheDaw-Client.git

### 2. Navigate to the Project Directory

cd BecheDaw-Client

### 3. Install Dependencies

npm install

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory and configure the required environment variables.

#### Required Environment Variables

NEXT_PUBLIC_AUTH_URL=http://localhost:5000
NEXT_PUBLIC_API_URL=http://localhost:5000/api

#### Optional Environment Variables

NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_CONTACT_PHONE=
NEXT_PUBLIC_FACEBOOK_URL=
NEXT_PUBLIC_INSTAGRAM_URL=
NEXT_PUBLIC_LINKEDIN_URL=
NEXT_PUBLIC_X_URL=

Configure these variables according to your application environment.

### 5. Run the Development Server

npm run dev

Open (http://localhost:3000) in your browser.

### 6. Build for Production

npm run build

### 7. Start the Production Server

npm start

## Related Repositories

- Client Repository - https://github.com/harun-codes/BecheDaw-Client
- Server Repository - https://github.com/harun-codes/BecheDaw-Server1

## License

This project was developed by Harun Or Roshid.
