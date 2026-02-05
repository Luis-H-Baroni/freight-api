import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Freight API',
      version: '1.0.0',
      description: 'REST API for freight calculation and management system',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
            },
            statusCode: {
              type: 'number',
            },
          },
        },
        UserRole: {
          type: 'string',
          enum: ['user', 'manager', 'delivery'],
        },
        FreightType: {
          type: 'string',
          enum: ['Normal', 'Sedex', 'Sedex10'],
        },
        PaymentMethod: {
          type: 'string',
          enum: ['credit_card', 'debit_card', 'pix'],
        },
        OrderStatus: {
          type: 'string',
          enum: ['pending', 'confirmed', 'paid', 'shipped', 'delivered', 'cancelled'],
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'number',
            },
            name: {
              type: 'string',
            },
            email: {
              type: 'string',
            },
            phone: {
              type: 'string',
            },
            role: {
              $ref: '#/components/schemas/UserRole',
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['**/src/features/**/*.js'],
};

export const swaggerSpec = swaggerJsdoc(options);
