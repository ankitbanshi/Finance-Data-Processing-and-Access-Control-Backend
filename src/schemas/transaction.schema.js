const { z } = require("zod");
const { TRANSACTION_TYPES } = require("../config/constants");

const transactionIdParamSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

const createTransactionSchema = z.object({
  body: z.object({
    user_id: z.coerce.number().int().positive().optional(),
    amount: z.coerce.number().positive(),
    type: z.enum([TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE]),
    category: z.string().min(1).max(100),
    date: z.string().date(),
    notes: z.string().max(1000).optional(),
  }),
});

const updateTransactionSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z
    .object({
      amount: z.coerce.number().positive().optional(),
      type: z.enum([TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE]).optional(),
      category: z.string().min(1).max(100).optional(),
      date: z.string().date().optional(),
      notes: z.string().max(1000).nullable().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field must be provided",
    }),
});

const listTransactionQuerySchema = z.object({
  query: z.object({
    type: z.enum([TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE]).optional(),
    category: z.string().min(1).optional(),
    from: z.string().date().optional(),
    to: z.string().date().optional(),
    search: z.string().min(1).optional(),
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    sort: z.enum(["date", "amount", "category", "created_at"]).optional(),
    order: z.enum(["asc", "desc"]).optional(),
  }),
});

module.exports = {
  transactionIdParamSchema,
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionQuerySchema,
};
