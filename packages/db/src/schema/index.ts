import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  timestamp,
  pgEnum,
  jsonb,
  real,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================================
// ENUMS
// ============================================================

export const userRoleEnum = pgEnum("user_role", [
  "client",
  "freelancer",
  "both",
]);

export const availabilityEnum = pgEnum("availability", [
  "available",
  "busy",
  "unavailable",
]);

export const listingStatusEnum = pgEnum("listing_status", [
  "draft",
  "active",
  "paused",
]);

export const jobStatusEnum = pgEnum("job_status", [
  "open",
  "in_progress",
  "completed",
  "cancelled",
]);

export const proposalStatusEnum = pgEnum("proposal_status", [
  "pending",
  "accepted",
  "rejected",
  "withdrawn",
]);

export const orderTypeEnum = pgEnum("order_type", [
  "gig_purchase",
  "job_contract",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending_payment",
  "escrow_funded",
  "in_progress",
  "delivered",
  "revision_requested",
  "completed",
  "disputed",
  "cancelled",
  "refunded",
]);

export const transactionTypeEnum = pgEnum("transaction_type", [
  "escrow_in",
  "escrow_release",
  "payout",
  "refund",
  "platform_fee",
]);

export const transactionStatusEnum = pgEnum("transaction_status", [
  "pending",
  "completed",
  "failed",
]);

export const disputeStatusEnum = pgEnum("dispute_status", [
  "open",
  "under_review",
  "resolved",
]);

export const disputeResolutionEnum = pgEnum("dispute_resolution", [
  "refund_client",
  "pay_freelancer",
  "split",
]);

export const reportTargetTypeEnum = pgEnum("report_target_type", [
  "user",
  "service_listing",
  "review",
  "job_post",
]);

export const reportStatusEnum = pgEnum("report_status", [
  "pending",
  "reviewed",
  "action_taken",
  "dismissed",
]);

// ============================================================
// USERS
// ============================================================

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey(), // matches supabase auth.users.id
    email: varchar("email", { length: 255 }).notNull().unique(),
    phone: varchar("phone", { length: 20 }),
    fullName: varchar("full_name", { length: 255 }).notNull(),
    avatarUrl: text("avatar_url"),
    role: userRoleEnum("role").notNull().default("client"),
    isVerified: boolean("is_verified").notNull().default(false),
    isAdmin: boolean("is_admin").notNull().default(false),
    idDocumentUrl: text("id_document_url"),
    bio: text("bio"),
    location: varchar("location", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("users_email_idx").on(table.email),
    index("users_role_idx").on(table.role),
  ]
);

// ============================================================
// CATEGORIES
// ============================================================

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  icon: varchar("icon", { length: 50 }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ============================================================
// FREELANCER PROFILES
// ============================================================

export const freelancerProfiles = pgTable(
  "freelancer_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    headline: varchar("headline", { length: 255 }),
    skills: text("skills").array(),
    hourlyRate: integer("hourly_rate"), // KES cents
    availability: availabilityEnum("availability")
      .notNull()
      .default("available"),
    ratingAvg: real("rating_avg").notNull().default(0),
    reviewCount: integer("review_count").notNull().default(0),
    completedJobs: integer("completed_jobs").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("freelancer_profiles_user_id_idx").on(table.userId),
    index("freelancer_profiles_availability_idx").on(table.availability),
  ]
);

// ============================================================
// SERVICE LISTINGS (Fiverr-style gigs)
// ============================================================

export const serviceListings = pgTable(
  "service_listings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    freelancerId: uuid("freelancer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    price: integer("price").notNull(), // KES cents
    deliveryDays: integer("delivery_days").notNull(),
    revisionsIncluded: integer("revisions_included").notNull().default(1),
    images: text("images").array(),
    status: listingStatusEnum("status").notNull().default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("service_listings_freelancer_id_idx").on(table.freelancerId),
    index("service_listings_category_id_idx").on(table.categoryId),
    index("service_listings_status_idx").on(table.status),
  ]
);

// ============================================================
// JOB POSTS (Upwork-style)
// ============================================================

export const jobPosts = pgTable(
  "job_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: uuid("client_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description").notNull(),
    budgetMin: integer("budget_min").notNull(), // KES cents
    budgetMax: integer("budget_max").notNull(), // KES cents
    deadline: timestamp("deadline", { withTimezone: true }),
    status: jobStatusEnum("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("job_posts_client_id_idx").on(table.clientId),
    index("job_posts_category_id_idx").on(table.categoryId),
    index("job_posts_status_idx").on(table.status),
  ]
);

// ============================================================
// PROPOSALS
// ============================================================

export const proposals = pgTable(
  "proposals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    jobId: uuid("job_id")
      .notNull()
      .references(() => jobPosts.id, { onDelete: "cascade" }),
    freelancerId: uuid("freelancer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    coverLetter: text("cover_letter").notNull(),
    proposedPrice: integer("proposed_price").notNull(), // KES cents
    estimatedDays: integer("estimated_days").notNull(),
    status: proposalStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("proposals_job_id_idx").on(table.jobId),
    index("proposals_freelancer_id_idx").on(table.freelancerId),
  ]
);

// ============================================================
// ORDERS (unified for both flows)
// ============================================================

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderType: orderTypeEnum("order_type").notNull(),
    serviceListingId: uuid("service_listing_id").references(
      () => serviceListings.id
    ),
    jobPostId: uuid("job_post_id").references(() => jobPosts.id),
    clientId: uuid("client_id")
      .notNull()
      .references(() => users.id),
    freelancerId: uuid("freelancer_id")
      .notNull()
      .references(() => users.id),
    agreedPrice: integer("agreed_price").notNull(), // KES cents
    clientFee: integer("client_fee").notNull(), // 5% of agreed_price
    freelancerFee: integer("freelancer_fee").notNull(), // 5% of agreed_price
    platformTotal: integer("platform_total").notNull(), // 10% of agreed_price
    status: orderStatusEnum("status").notNull().default("pending_payment"),
    mpesaCheckoutId: varchar("mpesa_checkout_id", { length: 255 }),
    fundedAt: timestamp("funded_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("orders_client_id_idx").on(table.clientId),
    index("orders_freelancer_id_idx").on(table.freelancerId),
    index("orders_status_idx").on(table.status),
  ]
);

// ============================================================
// ORDER DELIVERIES
// ============================================================

export const orderDeliveries = pgTable("order_deliveries", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  attachments: text("attachments").array(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ============================================================
// REVIEWS
// ============================================================

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    reviewerId: uuid("reviewer_id")
      .notNull()
      .references(() => users.id),
    revieweeId: uuid("reviewee_id")
      .notNull()
      .references(() => users.id),
    rating: integer("rating").notNull(), // 1-5
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("reviews_order_id_idx").on(table.orderId),
    index("reviews_reviewee_id_idx").on(table.revieweeId),
  ]
);

// ============================================================
// CONVERSATIONS
// ============================================================

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    participant1: uuid("participant_1")
      .notNull()
      .references(() => users.id),
    participant2: uuid("participant_2")
      .notNull()
      .references(() => users.id),
    orderId: uuid("order_id").references(() => orders.id),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("conversations_participant_1_idx").on(table.participant1),
    index("conversations_participant_2_idx").on(table.participant2),
  ]
);

// ============================================================
// MESSAGES
// ============================================================

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id")
      .notNull()
      .references(() => users.id),
    content: text("content").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("messages_conversation_id_idx").on(table.conversationId),
    index("messages_sender_id_idx").on(table.senderId),
  ]
);

// ============================================================
// TRANSACTIONS
// ============================================================

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    type: transactionTypeEnum("type").notNull(),
    amount: integer("amount").notNull(), // KES cents
    mpesaRef: varchar("mpesa_ref", { length: 255 }),
    status: transactionStatusEnum("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("transactions_order_id_idx").on(table.orderId),
    index("transactions_user_id_idx").on(table.userId),
  ]
);

// ============================================================
// DISPUTES
// ============================================================

export const disputes = pgTable("disputes", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id),
  raisedBy: uuid("raised_by")
    .notNull()
    .references(() => users.id),
  reason: varchar("reason", { length: 255 }).notNull(),
  description: text("description").notNull(),
  adminNotes: text("admin_notes"),
  status: disputeStatusEnum("status").notNull().default("open"),
  resolution: disputeResolutionEnum("resolution"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
});

// ============================================================
// NOTIFICATIONS
// ============================================================

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 50 }).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    body: text("body"),
    data: jsonb("data"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("notifications_user_id_idx").on(table.userId),
    index("notifications_read_at_idx").on(table.readAt),
  ]
);

// ============================================================
// REPORTS (flag system)
// ============================================================

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: uuid("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: reportTargetTypeEnum("target_type").notNull(),
    targetId: uuid("target_id").notNull(),
    reason: varchar("reason", { length: 255 }).notNull(),
    description: text("description"),
    status: reportStatusEnum("status").notNull().default("pending"),
    adminNotes: text("admin_notes"),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("reports_reporter_id_idx").on(table.reporterId),
    index("reports_target_type_target_id_idx").on(
      table.targetType,
      table.targetId
    ),
    index("reports_status_idx").on(table.status),
  ]
);

// ============================================================
// RELATIONS
// ============================================================

export const usersRelations = relations(users, ({ one, many }) => ({
  freelancerProfile: one(freelancerProfiles, {
    fields: [users.id],
    references: [freelancerProfiles.userId],
  }),
  serviceListings: many(serviceListings),
  jobPosts: many(jobPosts),
  proposals: many(proposals),
  clientOrders: many(orders, { relationName: "clientOrders" }),
  freelancerOrders: many(orders, { relationName: "freelancerOrders" }),
  reviewsGiven: many(reviews, { relationName: "reviewsGiven" }),
  reviewsReceived: many(reviews, { relationName: "reviewsReceived" }),
  notifications: many(notifications),
}));

export const freelancerProfilesRelations = relations(
  freelancerProfiles,
  ({ one }) => ({
    user: one(users, {
      fields: [freelancerProfiles.userId],
      references: [users.id],
    }),
  })
);

export const categoriesRelations = relations(categories, ({ many }) => ({
  serviceListings: many(serviceListings),
  jobPosts: many(jobPosts),
}));

export const serviceListingsRelations = relations(
  serviceListings,
  ({ one }) => ({
    freelancer: one(users, {
      fields: [serviceListings.freelancerId],
      references: [users.id],
    }),
    category: one(categories, {
      fields: [serviceListings.categoryId],
      references: [categories.id],
    }),
  })
);

export const jobPostsRelations = relations(jobPosts, ({ one, many }) => ({
  client: one(users, {
    fields: [jobPosts.clientId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [jobPosts.categoryId],
    references: [categories.id],
  }),
  proposals: many(proposals),
}));

export const proposalsRelations = relations(proposals, ({ one }) => ({
  job: one(jobPosts, {
    fields: [proposals.jobId],
    references: [jobPosts.id],
  }),
  freelancer: one(users, {
    fields: [proposals.freelancerId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  serviceListing: one(serviceListings, {
    fields: [orders.serviceListingId],
    references: [serviceListings.id],
  }),
  jobPost: one(jobPosts, {
    fields: [orders.jobPostId],
    references: [jobPosts.id],
  }),
  client: one(users, {
    fields: [orders.clientId],
    references: [users.id],
    relationName: "clientOrders",
  }),
  freelancer: one(users, {
    fields: [orders.freelancerId],
    references: [users.id],
    relationName: "freelancerOrders",
  }),
  deliveries: many(orderDeliveries),
  reviews: many(reviews),
  transactions: many(transactions),
}));

export const orderDeliveriesRelations = relations(
  orderDeliveries,
  ({ one }) => ({
    order: one(orders, {
      fields: [orderDeliveries.orderId],
      references: [orders.id],
    }),
  })
);

export const reviewsRelations = relations(reviews, ({ one }) => ({
  order: one(orders, {
    fields: [reviews.orderId],
    references: [orders.id],
  }),
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
    relationName: "reviewsGiven",
  }),
  reviewee: one(users, {
    fields: [reviews.revieweeId],
    references: [users.id],
    relationName: "reviewsReceived",
  }),
}));

export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    user1: one(users, {
      fields: [conversations.participant1],
      references: [users.id],
    }),
    user2: one(users, {
      fields: [conversations.participant2],
      references: [users.id],
    }),
    order: one(orders, {
      fields: [conversations.orderId],
      references: [orders.id],
    }),
    messages: many(messages),
  })
);

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  order: one(orders, {
    fields: [transactions.orderId],
    references: [orders.id],
  }),
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const disputesRelations = relations(disputes, ({ one }) => ({
  order: one(orders, {
    fields: [disputes.orderId],
    references: [orders.id],
  }),
  raisedByUser: one(users, {
    fields: [disputes.raisedBy],
    references: [users.id],
  }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  reporter: one(users, {
    fields: [reports.reporterId],
    references: [users.id],
  }),
}));
