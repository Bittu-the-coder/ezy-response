/**
 * ezy-response Demo - Comprehensive showcase of all features
 *
 * This demo demonstrates how ezy-response transforms verbose Express.js
 * response handling into clean, one-liner syntax for various scenarios.
 *
 * @author Bittu-the-coder
 * @version 1.0.0
 */

const express = require('express');
const ezyResponse = require('./index'); // Use relative path for demo
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔌 Setup ezy-response middleware
app.use(ezyResponse());

// Sample data for demonstration
const users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user' },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'moderator' },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'user' },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', role: 'user' }
];

const products = [
  { id: 1, name: 'Laptop', price: 999.99, category: 'Electronics' },
  { id: 2, name: 'Phone', price: 699.99, category: 'Electronics' },
  { id: 3, name: 'Book', price: 19.99, category: 'Education' },
  { id: 4, name: 'Headphones', price: 149.99, category: 'Electronics' },
  { id: 5, name: 'Keyboard', price: 79.99, category: 'Electronics' }
];

// 🏠 Home route with package info
app.get('/', (req, res) => {
  res.success({
    message: 'Welcome to ezy-response Demo!',
    data: {
      package: 'ezy-response',
      version: '1.0.0',
      description: 'Simplified Express.js response handling with clean one-liner syntax',
      availableRoutes: [
        'GET /users - List all users',
        'GET /users/:id - Get user by ID',
        'POST /users - Create new user',
        'PUT /users/:id - Update user',
        'DELETE /users/:id - Delete user',
        'GET /users/paginated - Paginated users',
        'GET /products/search - Search products',
        'GET /download/readme - Download README file',
        'GET /admin/dashboard - Admin-only route',
        'GET /error-demo - Error demonstration',
        'POST /upload - File upload demo',
        'GET /api-info - API information'
      ]
    }
  });
});

// ✅ SUCCESS RESPONSES

// Basic success response
app.get('/users', (req, res) => {
  res.success({
    message: 'Users retrieved successfully',
    data: users
  });
});

// 📊 PAGINATION RESPONSE (moved before /users/:id to avoid conflict)
app.get('/users/paginated', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 2;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedUsers = users.slice(startIndex, endIndex);

  res.paginated({
    message: 'Paginated users retrieved successfully',
    data: paginatedUsers,
    pagination: {
      page,
      limit,
      total: users.length,
      totalPages: Math.ceil(users.length / limit)
    }
  });
});

// Success with metadata
app.get('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.notFound({
      message: 'User not found',
      error: `No user exists with ID: ${userId}`
    });
  }

  res.success({
    message: 'User retrieved successfully',
    data: user,
    meta: {
      requestId: Date.now(),
      timestamp: new Date().toISOString()
    }
  });
}); // Create user with 201 status
app.post('/users', (req, res) => {
  const { name, email, role } = req.body;

  // Validation
  if (!name || !email) {
    return res.validationError({
      message: 'Validation failed',
      errors: [
        ...(!name ? [{ field: 'name', message: 'Name is required' }] : []),
        ...(!email ? [{ field: 'email', message: 'Email is required' }] : [])
      ]
    });
  }

  // Check if email already exists
  if (users.some(u => u.email === email)) {
    return res.conflict({
      message: 'User already exists',
      error: 'A user with this email already exists'
    });
  }

  const newUser = {
    id: users.length + 1,
    name,
    email,
    role: role || 'user'
  };

  users.push(newUser);

  res.created({
    message: 'User created successfully',
    data: newUser
  });
});

// Update user
app.put('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.notFound({
      message: 'User not found',
      error: `No user exists with ID: ${userId}`
    });
  }

  const { name, email, role } = req.body;

  if (name) users[userIndex].name = name;
  if (email) users[userIndex].email = email;
  if (role) users[userIndex].role = role;

  res.success({
    message: 'User updated successfully',
    data: users[userIndex]
  });
});

// Delete user
app.delete('/users/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    return res.notFound({
      message: 'User not found',
      error: `No user exists with ID: ${userId}`
    });
  }

  users.splice(userIndex, 1);

  res.success({
    message: 'User deleted successfully',
    data: { deletedUserId: userId }
  });
});

// 🔍 SEARCH WITH CUSTOM RESPONSE

app.get('/products/search', (_req, _res) => {});

// 📊 PAGINATION RESPONSE

app.get('/users/paginated', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 2;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedUsers = users.slice(startIndex, endIndex);

  res.paginated({
    message: 'Paginated users retrieved successfully',
    data: paginatedUsers,
    pagination: {
      page,
      limit,
      total: users.length,
      totalPages: Math.ceil(users.length / limit)
    }
  });
});

// 🔍 SEARCH WITH CUSTOM RESPONSE

app.get('/products/search', (req, res) => {
  const { query, category, minPrice, maxPrice } = req.query;

  if (!query && !category && !minPrice && !maxPrice) {
    return res.badRequest({
      message: 'Search parameters required',
      error: 'At least one search parameter (query, category, minPrice, maxPrice) is required'
    });
  }

  let filteredProducts = [...products];

  if (query) {
    filteredProducts = filteredProducts.filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );
  }

  if (category) {
    filteredProducts = filteredProducts.filter(
      p => p.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (minPrice) {
    filteredProducts = filteredProducts.filter(p => p.price >= parseFloat(minPrice));
  }

  if (maxPrice) {
    filteredProducts = filteredProducts.filter(p => p.price <= parseFloat(maxPrice));
  }

  res.success({
    message: `Found ${filteredProducts.length} products`,
    data: filteredProducts,
    meta: {
      searchCriteria: { query, category, minPrice, maxPrice },
      resultCount: filteredProducts.length,
      totalProducts: products.length
    }
  });
});

// 📁 FILE DOWNLOAD

app.get('/download/readme', (req, res) => {
  const readmePath = path.join(__dirname, 'README.md');

  if (!fs.existsSync(readmePath)) {
    return res.notFound({
      message: 'File not found',
      error: 'README.md file does not exist'
    });
  }

  res.download({
    filePath: readmePath,
    filename: 'ezy-response-readme.md',
    headers: {
      'Content-Description': 'ezy-response README file'
    }
  });
});

// 🔐 AUTHORIZATION DEMO

app.get('/admin/dashboard', (req, res) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.unauthorized({
      message: 'Access denied',
      error: 'Authorization header is required'
    });
  }

  if (authHeader !== 'Bearer admin-token') {
    return res.forbidden({
      message: 'Insufficient permissions',
      error: 'Admin access required'
    });
  }

  res.success({
    message: 'Admin dashboard data',
    data: {
      totalUsers: users.length,
      totalProducts: products.length,
      systemInfo: {
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime()
      }
    }
  });
});

// ❌ ERROR RESPONSES DEMO

app.get('/error-demo', (req, res) => {
  const errorType = req.query.type || 'generic';

  switch (errorType) {
    case 'server':
      res.serverError({
        message: 'Internal server error occurred',
        error: 'Database connection failed'
      });
      break;

    case 'notfound':
      res.notFound({
        message: 'Resource not found',
        error: 'The requested resource does not exist'
      });
      break;

    case 'badrequest':
      res.badRequest({
        message: 'Invalid request',
        error: 'Request parameters are malformed'
      });
      break;

    case 'unauthorized':
      res.unauthorized({
        message: 'Authentication required',
        error: 'Please provide valid credentials'
      });
      break;

    case 'forbidden':
      res.forbidden({
        message: 'Access forbidden',
        error: 'You do not have permission to access this resource'
      });
      break;

    case 'conflict':
      res.conflict({
        message: 'Resource conflict',
        error: 'The resource already exists or conflicts with current state'
      });
      break;

    case 'validation':
      res.validationError({
        message: 'Validation failed',
        errors: [
          { field: 'email', message: 'Invalid email format' },
          { field: 'age', message: 'Age must be between 18 and 100' }
        ]
      });
      break;

    default:
      res.error({
        message: 'Generic error demonstration',
        error: 'This is a sample error response',
        code: 'DEMO_ERROR'
      });
  }
});

// 📤 FILE UPLOAD DEMO

app.post('/upload', (req, res) => {
  // Simulate file upload validation
  const contentType = req.headers['content-type'];

  if (!contentType || !contentType.includes('multipart/form-data')) {
    return res.badRequest({
      message: 'Invalid file upload',
      error: 'Content-Type must be multipart/form-data'
    });
  }

  // Simulate successful upload
  res.created({
    message: 'File uploaded successfully',
    data: {
      filename: 'demo-file.txt',
      size: '1.2 MB',
      uploadedAt: new Date().toISOString()
    }
  });
});

// 📋 API INFORMATION

app.get('/api-info', (req, res) => {
  res.custom({
    statusCode: 200,
    data: {
      api: {
        name: 'ezy-response Demo API',
        version: '1.0.0',
        description: 'Comprehensive demonstration of ezy-response features'
      },
      features: [
        'Standardized response format',
        'One-liner syntax',
        'Built-in pagination support',
        'File streaming capabilities',
        'Comprehensive error handling',
        'TypeScript support',
        'Compression support'
      ],
      responseTypes: [
        'success',
        'error',
        'created',
        'updated',
        'deleted',
        'notFound',
        'badRequest',
        'unauthorized',
        'forbidden',
        'conflict',
        'validationError',
        'serverError',
        'paginated',
        'custom',
        'download'
      ],
      stats: {
        totalRoutes: 13,
        demonstratedMethods: 14,
        sampleUsers: users.length,
        sampleProducts: products.length
      }
    },
    headers: {
      'X-API-Version': '1.0.0',
      'X-Demo-Mode': 'true'
    }
  });
});

// 404 Handler
app.use('*', (req, res) => {
  res.notFound({
    message: 'Route not found',
    error: `The route ${req.method} ${req.originalUrl} does not exist`,
    meta: {
      availableRoutes: [
        'GET /',
        'GET /users',
        'GET /users/:id',
        'POST /users',
        'PUT /users/:id',
        'DELETE /users/:id',
        'GET /users/paginated',
        'GET /products/search',
        'GET /download/readme',
        'GET /admin/dashboard',
        'GET /error-demo',
        'POST /upload',
        'GET /api-info'
      ]
    }
  });
});

// Error handling middleware
app.use((err, req, res, _next) => {
  console.error('Error:', err);

  res.serverError({
    message: 'An unexpected error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
    code: 'INTERNAL_ERROR'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 ezy-response Demo Server Started!');
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log('');
  console.log('📋 Available Demo Routes:');
  console.log(
    `   🏠 GET  http://localhost:${PORT}/                    - Home page with all routes`
  );
  console.log(`   👥 GET  http://localhost:${PORT}/users               - List all users`);
  console.log(`   👤 GET  http://localhost:${PORT}/users/1             - Get user by ID`);
  console.log(`   ➕ POST http://localhost:${PORT}/users               - Create new user`);
  console.log(`   ✏️  PUT  http://localhost:${PORT}/users/1             - Update user`);
  console.log(`   🗑️  DEL  http://localhost:${PORT}/users/1             - Delete user`);
  console.log(`   📄 GET  http://localhost:${PORT}/users/paginated     - Paginated users`);
  console.log(`   🔍 GET  http://localhost:${PORT}/products/search     - Search products`);
  console.log(`   📁 GET  http://localhost:${PORT}/download/readme     - Download README`);
  console.log(`   🔐 GET  http://localhost:${PORT}/admin/dashboard     - Admin dashboard`);
  console.log(`   ❌ GET  http://localhost:${PORT}/error-demo          - Error demonstrations`);
  console.log(`   📤 POST http://localhost:${PORT}/upload              - File upload demo`);
  console.log(`   📋 GET  http://localhost:${PORT}/api-info            - API information`);
  console.log('');
  console.log('💡 Try these examples:');
  console.log(`   curl http://localhost:${PORT}/`);
  console.log(`   curl http://localhost:${PORT}/users`);
  console.log(`   curl "http://localhost:${PORT}/users/paginated?page=2&limit=3"`);
  console.log(`   curl "http://localhost:${PORT}/products/search?query=laptop"`);
  console.log(`   curl "http://localhost:${PORT}/error-demo?type=validation"`);
  console.log(
    `   curl -H "Authorization: Bearer admin-token" http://localhost:${PORT}/admin/dashboard`
  );
  console.log('');
  console.log('🛑 Press Ctrl+C to stop the server');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  server.close(() => {
    console.log('✅ Server stopped successfully');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server stopped successfully');
    process.exit(0);
  });
});

module.exports = app;
