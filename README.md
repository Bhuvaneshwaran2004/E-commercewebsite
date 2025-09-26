# E-Commerce Full-Stack Application

A modern, full-stack e-commerce website built with React, Node.js, TypeScript, and MongoDB. This application provides a complete shopping experience with user authentication, product management, shopping cart, order processing, and payment integration.

## 🚀 Features

### Frontend Features
- **Modern UI/UX**: Built with React 18, TypeScript, and Tailwind CSS
- **Responsive Design**: Mobile-first approach with beautiful, responsive components
- **Product Catalog**: Browse products with filtering, sorting, and search functionality
- **Product Details**: Detailed product pages with image galleries and reviews
- **Shopping Cart**: Add/remove items, quantity management, and persistent cart
- **User Authentication**: Login, registration, and profile management
- **Order Management**: View order history and track order status
- **Payment Integration**: Secure payment processing with Stripe
- **State Management**: React Context for global state management
- **API Integration**: React Query for efficient data fetching and caching

### Backend Features
- **RESTful API**: Well-structured API endpoints with proper HTTP methods
- **Authentication & Authorization**: JWT-based authentication with role-based access
- **Database Management**: MongoDB with Mongoose ODM
- **Data Validation**: Comprehensive input validation and sanitization
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Security**: Helmet for security headers, rate limiting, and CORS protection
- **File Upload**: Support for product image uploads
- **Order Processing**: Complete order lifecycle management
- **Payment Processing**: Stripe integration for secure payments

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **React Hot Toast** - Notifications
- **Lucide React** - Icons
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Stripe** - Payment processing
- **Bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **Helmet** - Security
- **CORS** - Cross-origin resource sharing

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### 1. Clone the repository
```bash
git clone <repository-url>
cd ecommerce-website
```

### 2. Install dependencies
```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 3. Environment Setup

#### Backend Environment
Create a `.env` file in the `backend` directory:
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
```

#### Frontend Environment
Create a `.env` file in the `frontend` directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
```

### 4. Database Setup
Make sure MongoDB is running on your system or use a cloud MongoDB instance like MongoDB Atlas.

### 5. Run the Application

#### Development Mode (Both Frontend and Backend)
```bash
# From the root directory
npm run dev
```

#### Run Frontend Only
```bash
cd frontend
npm start
```

#### Run Backend Only
```bash
cd backend
npm run dev
```

## 🚀 Usage

### 1. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

### 2. Default Admin Account
After setting up the database, you can create an admin account by registering through the API or directly in the database.

### 3. API Endpoints

#### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

#### Products
- `GET /api/products` - Get all products (with filtering, sorting, pagination)
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)
- `POST /api/products/:id/reviews` - Create product review

#### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/pay` - Update order to paid
- `PUT /api/orders/:id/deliver` - Update order to delivered (Admin only)

#### Payment
- `POST /api/payment/create-payment-intent` - Create Stripe payment intent

## 🔧 Configuration

### Database Configuration
The application uses MongoDB. Update the `MONGODB_URI` in your backend `.env` file to point to your MongoDB instance.

### Stripe Configuration
1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Stripe dashboard
3. Update the Stripe keys in your environment files

### JWT Configuration
Update the `JWT_SECRET` in your backend `.env` file with a secure, random string.

## 📁 Project Structure

```
ecommerce-website/
├── frontend/                 # React frontend application
│   ├── public/              # Static files
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts for state management
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service functions
│   │   ├── types/          # TypeScript type definitions
│   │   └── App.tsx         # Main App component
│   ├── package.json
│   └── tailwind.config.js
├── backend/                 # Node.js backend application
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   └── index.ts        # Main server file
│   ├── package.json
│   └── tsconfig.json
├── package.json            # Root package.json for scripts
└── README.md
```

## 🧪 Testing

### Frontend Testing
```bash
cd frontend
npm test
```

### Backend Testing
```bash
cd backend
npm test
```

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the frontend: `cd frontend && npm run build`
2. Deploy the `build` folder to your hosting service
3. Update the `REACT_APP_API_URL` environment variable

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set up your production environment variables
2. Deploy the backend code
3. Ensure MongoDB is accessible from your production environment

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions, please:
1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Contact the development team

## 🔮 Future Enhancements

- [ ] Real-time notifications
- [ ] Advanced search with filters
- [ ] Product recommendations
- [ ] Multi-vendor support
- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Email notifications
- [ ] Social media integration
- [ ] Multi-language support
- [ ] Dark mode theme

---

**Happy Coding! 🎉**
