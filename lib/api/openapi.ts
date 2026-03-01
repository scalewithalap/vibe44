/**
 * OpenAPI 3.0.3 Specification
 *
 * Defines the public API schema for this application.
 * Used by Scalar API Reference for interactive documentation.
 */

import { config, getTierIds } from "@/lib/config";

/**
 * Open Api Spec.
 */
export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: `${config.app.shortName} API`,
    version: config.app.version,
    description: `API documentation for ${config.app.shortName}. Provides endpoints for user management, billing, API keys, health monitoring, and support.`,
    contact: {
      name: "API Support",
      email: config.app.supportEmail,
    },
  },
  servers: [
    {
      url: `${config.app.url}/api`,
      description:
        process.env.NODE_ENV === "production"
          ? "Production server"
          : "Development server",
    },
  ],
  tags: [
    { name: "Health", description: "System health and monitoring" },
    { name: "User", description: "User profile operations" },
    { name: "Developer", description: "API key management" },
    { name: "Billing", description: "Subscription and invoice operations" },
    { name: "Support", description: "Support ticket operations" },
    { name: "Admin", description: "Admin-only operations" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Get system health status",
        description:
          "Returns the health status of all critical dependencies (Database, Redis, Payment Provider, QStash). Returns 503 if any dependency is unhealthy.",
        operationId: "getHealth",
        security: [], // Public endpoint — no auth required
        responses: {
          "200": {
            description: "System healthy or degraded",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HealthResponse",
                },
              },
            },
          },
          "503": {
            description: "System unhealthy",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/HealthResponse",
                },
              },
            },
          },
        },
      },
    },
    "/user/profile": {
      get: {
        tags: ["User"],
        summary: "Get current user profile",
        description: "Returns the authenticated user's profile information.",
        operationId: "getUserProfile",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Profile",
                },
              },
            },
          },
          "401": {
            description: "Unauthorized",
          },
        },
      },
    },
    "/developer/api-keys": {
      get: {
        tags: ["Developer"],
        summary: "List API keys",
        description: "Returns all API keys for the authenticated user.",
        operationId: "listApiKeys",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/ApiKey",
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Developer"],
        summary: "Create API key",
        description: "Creates a new API key for the authenticated user.",
        operationId: "createApiKey",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Key name" },
                  scopes: {
                    type: "string",
                    description: "Comma-separated scopes",
                  },
                },
                required: ["name"],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "API key created",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/ApiKeyCreated",
                },
              },
            },
          },
        },
      },
    },
    "/developer/api-keys/{keyId}": {
      delete: {
        tags: ["Developer"],
        summary: "Revoke API key",
        description: "Revokes an API key, making it unusable.",
        operationId: "revokeApiKey",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "path",
            name: "keyId",
            required: true,
            schema: {
              type: "string",
              format: "uuid",
            },
          },
        ],
        responses: {
          "200": {
            description: "API key revoked",
          },
          "404": {
            description: "API key not found",
          },
        },
      },
    },
    "/billing/subscription": {
      get: {
        tags: ["Billing"],
        summary: "Get subscription status",
        description: "Returns the current user's subscription details.",
        operationId: "getSubscription",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Successful response",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/Subscription",
                },
              },
            },
          },
        },
      },
    },
    "/billing/checkout": {
      post: {
        tags: ["Billing"],
        summary: "Create checkout session",
        description:
          "Creates a checkout session for subscription signup or upgrade.",
        operationId: "createCheckout",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  priceId: {
                    type: "string",
                    description: "Price ID from payment provider",
                  },
                  successUrl: {
                    type: "string",
                    description: "Redirect on success",
                  },
                  cancelUrl: {
                    type: "string",
                    description: "Redirect on cancel",
                  },
                },
                required: ["priceId"],
              },
            },
          },
        },
        responses: {
          "200": {
            description: "Checkout session created",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    url: {
                      type: "string",
                      description: "Checkout URL to redirect to",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/billing/portal": {
      post: {
        tags: ["Billing"],
        summary: "Create billing portal session",
        description:
          "Creates a billing portal session for subscription management.",
        operationId: "createPortal",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Portal session created",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    url: {
                      type: "string",
                      description: "Portal URL to redirect to",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/billing/usage": {
      get: {
        tags: ["Billing"],
        summary: "Get usage statistics",
        description:
          "Returns the current user's credit usage for the billing period.",
        operationId: "getUsage",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Usage statistics",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UsageStats",
                },
              },
            },
          },
        },
      },
    },
    "/invoices": {
      get: {
        tags: ["Billing"],
        summary: "List invoices",
        description: "Returns all invoices for the authenticated user.",
        operationId: "listInvoices",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Invoice list",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/Invoice",
                  },
                },
              },
            },
          },
        },
      },
    },
    "/support/tickets": {
      get: {
        tags: ["Support"],
        summary: "List support tickets",
        description: "Returns all support tickets for the authenticated user.",
        operationId: "listTickets",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Ticket list",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: {
                    $ref: "#/components/schemas/SupportTicket",
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Support"],
        summary: "Create support ticket",
        description: "Creates a new support ticket.",
        operationId: "createTicket",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  subject: { type: "string" },
                  description: { type: "string" },
                  priority: {
                    type: "string",
                    enum: ["low", "normal", "high", "urgent"],
                  },
                  category: {
                    type: "string",
                    enum: [
                      "general",
                      "billing",
                      "technical",
                      "feature_request",
                      "bug",
                    ],
                  },
                },
                required: ["subject", "description"],
              },
            },
          },
        },
        responses: {
          "201": {
            description: "Ticket created",
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/SupportTicket",
                },
              },
            },
          },
        },
      },
    },
    "/super-admin/users": {
      get: {
        tags: ["Admin"],
        summary: "List all users",
        description: "Returns a paginated list of all users. Admin only.",
        operationId: "listUsers",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: "query",
            name: "page",
            schema: { type: "integer" },
            description: "Page number",
          },
          {
            in: "query",
            name: "limit",
            schema: { type: "integer" },
            description: "Items per page",
          },
        ],
        responses: {
          "200": {
            description: "User list",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    users: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Profile" },
                    },
                    total: { type: "integer" },
                    page: { type: "integer" },
                    limit: { type: "integer" },
                  },
                },
              },
            },
          },
          "403": {
            description: "Forbidden - Admin only",
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Use your API key or JWT token",
      },
    },
    schemas: {
      HealthResponse: {
        type: "object",
        properties: {
          status: {
            type: "string",
            enum: ["healthy", "degraded", "unhealthy"],
          },
          timestamp: { type: "string", format: "date-time" },
          version: { type: "string" },
          uptime: { type: "integer", description: "Uptime in seconds" },
          dependencies: {
            type: "object",
            properties: {
              database: { $ref: "#/components/schemas/DependencyStatus" },
              redis: { $ref: "#/components/schemas/DependencyStatus" },
              paymentProvider: {
                $ref: "#/components/schemas/DependencyStatus",
              },
              qstash: { $ref: "#/components/schemas/DependencyStatus" },
            },
          },
        },
      },
      DependencyStatus: {
        type: "object",
        properties: {
          status: {
            type: "string",
            enum: ["healthy", "degraded", "unhealthy"],
          },
          latencyMs: { type: "integer" },
          message: { type: "string" },
        },
      },
      Profile: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          email: { type: "string", format: "email" },
          full_name: { type: "string" },
          avatar_url: { type: "string" },
          subscription_tier: {
            type: "string",
            enum: getTierIds(),
          },
          role: { type: "string", enum: ["user", "admin", "super-admin"] },
          created_at: { type: "string", format: "date-time" },
        },
      },
      ApiKey: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          key_prefix: { type: "string" },
          scopes: { type: "string" },
          is_active: { type: "boolean" },
          last_used_at: { type: "string", format: "date-time" },
          created_at: { type: "string", format: "date-time" },
        },
      },
      ApiKeyCreated: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          name: { type: "string" },
          key: {
            type: "string",
            description: "Full API key (shown only once)",
          },
        },
      },
      Subscription: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          status: {
            type: "string",
            enum: ["active", "canceled", "past_due", "trialing"],
          },
          price_id: { type: "string" },
          current_period_start: { type: "string", format: "date-time" },
          current_period_end: { type: "string", format: "date-time" },
          cancel_at_period_end: { type: "boolean" },
        },
      },
      UsageStats: {
        type: "object",
        properties: {
          used: { type: "integer" },
          limit: { type: "integer" },
          remaining: { type: "integer" },
          percentUsed: { type: "integer" },
          tier: { type: "string" },
        },
      },
      Invoice: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          invoice_number: { type: "string" },
          amount: { type: "integer", description: "Amount in cents" },
          currency: { type: "string" },
          status: { type: "string", enum: ["paid", "pending", "failed"] },
          invoice_date: { type: "string", format: "date-time" },
        },
      },
      SupportTicket: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          subject: { type: "string" },
          description: { type: "string" },
          priority: {
            type: "string",
            enum: ["low", "normal", "high", "urgent"],
          },
          status: {
            type: "string",
            enum: ["open", "in_progress", "waiting", "resolved", "closed"],
          },
          category: {
            type: "string",
            enum: ["general", "billing", "technical", "feature_request", "bug"],
          },
          created_at: { type: "string", format: "date-time" },
        },
      },
    },
  },
};
