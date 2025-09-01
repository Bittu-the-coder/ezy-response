const test = require('ava');
const ezyResponse = require('../index');

// Test individual exported functions
test('individual functions should be exported correctly', t => {
  t.is(typeof ezyResponse.success, 'function');
  t.is(typeof ezyResponse.error, 'function');
  t.is(typeof ezyResponse.custom, 'function');
  t.is(typeof ezyResponse.paginated, 'function');
  t.is(typeof ezyResponse.noContent, 'function');
  t.is(typeof ezyResponse.created, 'function');
  t.is(typeof ezyResponse.validationError, 'function');
  t.is(typeof ezyResponse.unauthorized, 'function');
  t.is(typeof ezyResponse.forbidden, 'function');
  t.is(typeof ezyResponse.notFound, 'function');
  t.is(typeof ezyResponse.conflict, 'function');
  t.is(typeof ezyResponse.rateLimitExceeded, 'function');
  t.is(typeof ezyResponse.streamFile, 'function');
  t.is(typeof ezyResponse.serverError, 'function');
});

test('main export should be a function (middleware)', t => {
  t.is(typeof ezyResponse, 'function');
});

test('middleware should return a function', t => {
  const middleware = ezyResponse();
  t.is(typeof middleware, 'function');
  t.is(middleware.length, 3); // req, res, next
});

test('middleware should accept options', t => {
  const middleware = ezyResponse({ enableCompression: true });
  t.is(typeof middleware, 'function');
});

// Test function bindings work correctly
test('individual functions should work when bound to mock response', t => {
  const mockResponse = {
    status: function (code) {
      this.statusCode = code;
      return this;
    },
    json: function (data) {
      this.data = data;
      return this;
    },
    set: function (key, value) {
      this.headers = this.headers || {};
      this.headers[key] = value;
      return this;
    },
    send: function () {
      return this;
    },
    sendFile: function (path) {
      this.filePath = path;
      return this;
    },
    statusCode: null,
    data: null,
    headers: {},
    filePath: null
  };

  // Test success function
  const boundSuccess = ezyResponse.success.bind(mockResponse);
  boundSuccess({ message: 'Test success', data: { id: 1 } });

  t.is(mockResponse.statusCode, 200);
  t.is(mockResponse.data.success, true);
  t.is(mockResponse.data.message, 'Test success');
  t.deepEqual(mockResponse.data.data, { id: 1 });
  t.true('timestamp' in mockResponse.data);
});

test('error function should work when bound to mock response', t => {
  const mockResponse = {
    status: function (code) {
      this.statusCode = code;
      return this;
    },
    json: function (data) {
      this.data = data;
      return this;
    }
  };

  const boundError = ezyResponse.error.bind(mockResponse);
  boundError({ message: 'Test error', statusCode: 400 });

  t.is(mockResponse.statusCode, 400);
  t.is(mockResponse.data.success, false);
  t.is(mockResponse.data.message, 'Test error');
  t.is(mockResponse.data.code, 'INTERNAL_ERROR');
});

test('custom function should work when bound to mock response', t => {
  const mockResponse = {
    status: function (code) {
      this.statusCode = code;
      return this;
    },
    json: function (data) {
      this.data = data;
      return this;
    },
    set: function (key, value) {
      this.headers = this.headers || {};
      this.headers[key] = value;
      return this;
    },
    headers: {}
  };

  const boundCustom = ezyResponse.custom.bind(mockResponse);
  boundCustom({
    statusCode: 418,
    data: { message: "I'm a teapot" },
    headers: { 'X-Custom': 'value' }
  });

  t.is(mockResponse.statusCode, 418);
  t.deepEqual(mockResponse.data, { message: "I'm a teapot" });
  t.is(mockResponse.headers['X-Custom'], 'value');
});

test('streamFile function should work when bound to mock response', t => {
  const mockResponse = {
    set: function (key, value) {
      this.headers = this.headers || {};
      this.headers[key] = value;
      return this;
    },
    sendFile: function (path) {
      this.filePath = path;
      return this;
    },
    headers: {},
    filePath: null
  };

  const boundStreamFile = ezyResponse.streamFile.bind(mockResponse);
  boundStreamFile({
    filePath: '/path/to/file.pdf',
    filename: 'document.pdf',
    mimeType: 'application/pdf',
    inline: true
  });

  t.is(mockResponse.filePath, '/path/to/file.pdf');
  t.is(mockResponse.headers['Content-Disposition'], 'inline; filename="document.pdf"');
  t.is(mockResponse.headers['Content-Type'], 'application/pdf');
});
