# Product Management System

A full-stack product management system built with Angular 17, Node.js/Express, and MySQL.

## Features

- **User Management**: CRUD operations with encrypted passwords
- **Category Management**: Create and manage product categories
- **Product Management**: Full CRUD with image upload
- **Bulk Upload**: Import products from CSV/Excel files
- **Report Generation**: Export products to CSV/XLSX
- **Server-side Pagination**: Efficient data handling
- **Sorting & Search**: Sort by price, search by name/category

## Prerequisites

- Node.js 18+
- MySQL 8.0+
- Angular CLI 17+

## Setup Instructions

### 1. Database Setup

Create a MySQL database:

```sql
CREATE DATABASE product_management;
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your MySQL credentials

# Start the server
npm run dev
```

The backend will run on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
ng serve
```

The frontend will run on `http://localhost:4200`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Users
- `GET /api/users` - List users (paginated)
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Categories
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Products
- `GET /api/products` - List products (paginated, sortable, searchable)
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `POST /api/products/bulk-upload` - Bulk upload products
- `GET /api/products/export` - Export products report

## Query Parameters for Products API

| Parameter | Description | Example |
|-----------|-------------|---------|
| `page` | Page number | `?page=1` |
| `limit` | Items per page | `?limit=10` |
| `search` | Search term | `?search=laptop` |
| `sortBy` | Sort field | `?sortBy=price` |
| `order` | Sort order | `?order=asc` or `?order=desc` |
| `categoryId` | Filter by category | `?categoryId=1` |

## Bulk Upload Format

CSV/Excel files should have these columns:
- `name` (required) - Product name
- `price` (required) - Product price
- `category` (required) - Category name or ID
- `description` (optional) - Product description
- `stock` (optional) - Stock quantity

See `sample_products.csv` for an example.

## Project Structure

```
nodejs/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── category.controller.js
│   │   └── product.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── upload.middleware.js
│   ├── models/
│   │   ├── index.js
│   │   ├── User.js
│   │   ├── Category.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── category.routes.js
│   │   └── product.routes.js
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   ├── models/
│   │   │   ├── services/
│   │   │   ├── app.component.ts
│   │   │   └── app.routes.ts
│   │   ├── environments/
│   │   ├── styles.css
│   │   ├── index.html
│   │   └── main.ts
│   ├── angular.json
│   ├── package.json
│   └── tsconfig.json
│
├── sample_products.csv
└── README.md
```

## License

MIT
