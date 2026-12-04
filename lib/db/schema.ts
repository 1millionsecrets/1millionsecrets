import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const capsules = pgTable('capsules', {
  id: serial('id').primaryKey(),
  tier: text('tier').notNull(),
  category: text('category').notNull(),
  teaser: text('teaser').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  tiktokUrl: text('tiktok_url'),
  instagramUrl: text('instagram_url'),
})
