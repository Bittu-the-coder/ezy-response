const test = require('ava');
const express = require('express');
const request = require('supertest');
const ezyResponse = require('../index');

// Helper function to create test app
function createApp(options) {
  const app = express();
  app.use(express.json());
  app.use(ezyResponse(options));
  return app;
}

test('middleware should add all response methods to res object', t => {
  const app = createApp();

  app.get('/test', (req, res) => {
    t.true(typeof res.success === 'function');
    t.true(typeof res.error === 'function');
    t.true(typeof res.custom === 'function');
    t.true(typeof res.paginated === 'function');
    t.true(typeof res.noContent === 'function');
    t.true(typeof res.created === 'function');
    t.true(typeof res.validationError === 'function');
    t.true(typeof res.unauthorized === 'function');
    t.true(typeof res.forbidden === 'function');
    t.true(typeof res.notFound === 'function');
    t.true(typeof res.conflict === 'function');
    t.true(typeof res.rateLimitExceeded === 'function');
    t.true(typeof res.streamFile === 'function');
    t.true(typeof res.serverError === 'function');

    res.success({ message: 'All methods available' });
  });

  return request(app).get('/test').expect(200);
});

test('success method should work with default options', async t => {
  const app = createApp();

  app.get('/success-default', (req, res) => {
    res.success();
  });

  const response = await request(app).get('/success-default').expect(200);

  t.is(response.body.success, true);
  t.is(response.body.message, 'Success');
  t.true('timestamp' in response.body);
  t.false('data' in response.body);
  t.false('meta' in response.body);
});

test('success method should work with custom options', async t => {
  const app = createApp();

  app.get('/success-custom', (req, res) => {
    res.success({
      message: 'Custom success message',
      data: { id: 1, name: 'test' },
      meta: { version: '1.0.0' },
      statusCode: 201
    });
  });

  const response = await request(app).get('/success-custom').expect(201);

  t.is(response.body.success, true);
  t.is(response.body.message, 'Custom success message');
  t.deepEqual(response.body.data, { id: 1, name: 'test' });
  t.deepEqual(response.body.meta, { version: '1.0.0' });
  t.true('timestamp' in response.body);
});

test('error method should work with default options', async t => {
  const app = createApp();

  app.get('/error-default', (req, res) => {
    res.error();
  });

  const response = await request(app).get('/error-default').expect(500);

  t.is(response.body.success, false);
  t.is(response.body.message, 'An error occurred');
  t.is(response.body.code, 'INTERNAL_ERROR');
  t.true('timestamp' in response.body);
});

test('error method should work with custom options', async t => {
  const app = createApp();

  app.get('/error-custom', (req, res) => {
    res.error({
      message: 'Custom error message',
      error: 'Detailed error info',
      code: 'CUSTOM_ERROR',
      statusCode: 400,
      meta: { requestId: 'req-123' }
    });
  });

  const response = await request(app).get('/error-custom').expect(400);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Custom error message');
  t.is(response.body.error, 'Detailed error info');
  t.is(response.body.code, 'CUSTOM_ERROR');
  t.deepEqual(response.body.meta, { requestId: 'req-123' });
  t.true('timestamp' in response.body);
});

test('custom method should work correctly', async t => {
  const app = createApp();

  app.get('/custom', (req, res) => {
    res.custom({
      statusCode: 418,
      data: { message: "I'm a teapot" },
      headers: { 'X-Custom-Header': 'custom-value' }
    });
  });

  const response = await request(app).get('/custom').expect(418);

  t.deepEqual(response.body, { message: "I'm a teapot" });
  t.is(response.headers['x-custom-header'], 'custom-value');
});

test('paginated method should work correctly', async t => {
  const app = createApp();

  app.get('/paginated', (req, res) => {
    res.paginated({
      data: [{ id: 1 }, { id: 2 }],
      pagination: {
        page: 1,
        limit: 10,
        total: 25,
        totalPages: 3,
        hasNext: true,
        hasPrev: false
      },
      message: 'Data retrieved successfully'
    });
  });

  const response = await request(app).get('/paginated').expect(200);

  t.is(response.body.success, true);
  t.is(response.body.message, 'Data retrieved successfully');
  t.deepEqual(response.body.data, [{ id: 1 }, { id: 2 }]);
  t.is(response.body.pagination.page, 1);
  t.is(response.body.pagination.total, 25);
  t.true('timestamp' in response.body);
});

test('noContent method should work with message', async t => {
  const app = createApp();

  app.get('/no-content-message', (req, res) => {
    res.noContent('Operation completed');
  });

  const response = await request(app).get('/no-content-message').expect(200);

  t.is(response.body.message, 'Operation completed');
  t.true('timestamp' in response.body);
});

test('noContent method should work without message', async t => {
  const app = createApp();

  app.get('/no-content-empty', (req, res) => {
    res.noContent();
  });

  const response = await request(app).get('/no-content-empty').expect(204);

  t.is(response.text, '');
});

test('created method should work correctly', async t => {
  const app = createApp();

  app.post('/created', (req, res) => {
    res.created({
      data: { id: 1, name: 'New Resource' },
      message: 'Resource created successfully',
      location: '/resources/1'
    });
  });

  const response = await request(app).post('/created').expect(201);

  t.is(response.body.success, true);
  t.is(response.body.message, 'Resource created successfully');
  t.deepEqual(response.body.data, { id: 1, name: 'New Resource' });
  t.is(response.headers.location, '/resources/1');
  t.true('timestamp' in response.body);
});

test('validationError method should work correctly', async t => {
  const app = createApp();

  app.post('/validation-error', (req, res) => {
    res.validationError({
      errors: [
        { field: 'email', message: 'Email is required' },
        { field: 'password', message: 'Password must be at least 8 characters' }
      ],
      message: 'Validation failed'
    });
  });

  const response = await request(app).post('/validation-error').expect(422);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Validation failed');
  t.is(response.body.code, 'VALIDATION_ERROR');
  t.is(response.body.errors.length, 2);
  t.is(response.body.errors[0].field, 'email');
  t.true('timestamp' in response.body);
});

test('unauthorized method should work correctly', async t => {
  const app = createApp();

  app.get('/unauthorized', (req, res) => {
    res.unauthorized('Custom unauthorized message');
  });

  const response = await request(app).get('/unauthorized').expect(401);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Custom unauthorized message');
  t.is(response.body.code, 'UNAUTHORIZED');
  t.true('timestamp' in response.body);
});

test('forbidden method should work correctly', async t => {
  const app = createApp();

  app.get('/forbidden', (req, res) => {
    res.forbidden();
  });

  const response = await request(app).get('/forbidden').expect(403);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Access forbidden');
  t.is(response.body.code, 'FORBIDDEN');
  t.true('timestamp' in response.body);
});

test('notFound method should work correctly', async t => {
  const app = createApp();

  app.get('/not-found', (req, res) => {
    res.notFound('Resource not found');
  });

  const response = await request(app).get('/not-found').expect(404);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Resource not found');
  t.is(response.body.code, 'NOT_FOUND');
  t.true('timestamp' in response.body);
});

test('conflict method should work correctly', async t => {
  const app = createApp();

  app.post('/conflict', (req, res) => {
    res.conflict('Email already exists');
  });

  const response = await request(app).post('/conflict').expect(409);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Email already exists');
  t.is(response.body.code, 'CONFLICT');
  t.true('timestamp' in response.body);
});

test('rateLimitExceeded method should work correctly', async t => {
  const app = createApp();

  app.get('/rate-limit', (req, res) => {
    res.rateLimitExceeded({
      message: 'Too many requests',
      retryAfter: 120
    });
  });

  const response = await request(app).get('/rate-limit').expect(429);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Too many requests');
  t.is(response.body.code, 'RATE_LIMIT_EXCEEDED');
  t.is(response.body.retryAfter, 120);
  t.is(response.headers['retry-after'], '120');
  t.true('timestamp' in response.body);
});

test('serverError method should work correctly', async t => {
  const app = createApp();

  app.get('/server-error', (req, res) => {
    res.serverError('Database connection failed');
  });

  const response = await request(app).get('/server-error').expect(500);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Database connection failed');
  t.is(response.body.code, 'INTERNAL_SERVER_ERROR');
  t.true('timestamp' in response.body);
});

test('serverError should include error details in development', async t => {
  // Save original NODE_ENV
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'development';

  const app = createApp();

  app.get('/server-error-dev', (req, res) => {
    res.serverError('Database error', { stack: 'Error stack trace' });
  });

  const response = await request(app).get('/server-error-dev').expect(500);

  t.is(response.body.success, false);
  t.is(response.body.message, 'Database error');
  t.deepEqual(response.body.error, { stack: 'Error stack trace' });

  // Restore original NODE_ENV
  process.env.NODE_ENV = originalNodeEnv;
});
