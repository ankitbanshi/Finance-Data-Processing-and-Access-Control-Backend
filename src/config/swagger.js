const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finflow API",
      version: "1.0.0",
      description: "Finance dashboard backend APIs with JWT auth and role-based access control.",
    },
    servers: [
      {
        url: "http://localhost:3000",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJSDoc(options);

swaggerSpec.paths = {
  "/api/health": {
    get: {
      summary: "Health check",
      responses: {
        200: {
          description: "Service health status",
        },
      },
    },
  },
  "/api/auth/login": {
    post: {
      summary: "Login user and return JWT",
      responses: {
        200: {
          description: "Authenticated",
        },
      },
    },
  },
  "/api/dashboard/summary": {
    get: {
      summary: "Get income/expense summary",
      security: [{ bearerAuth: [] }],
      responses: {
        200: {
          description: "Summary payload",
        },
      },
    },
  },
};

module.exports = swaggerSpec;
