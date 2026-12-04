import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const capsules = pgTable('capsules', {
  id: serial('id').primaryKey(),
  tier: text('tier').notNull(),
  category: text('category').notNull(),
  platform: text('platform').notNull(),
  handle: text('handle').notNull(),
  teaser: text('teaser').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
