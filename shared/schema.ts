import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, date, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const groups = pgTable("groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ageRange: text("age_range").notNull(),
  schedule: text("schedule").notNull(), // JSON string for schedule
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  groupId: varchar("group_id").references(() => groups.id),
  position: text("position").default("Неопределено"), // Позиция игрока
  level: text("level").default("Начинающий"), // Уровень игрока
  createdAt: timestamp("created_at").defaultNow(),
});

export const trainings = pgTable("trainings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groups.id),
  date: date("date").notNull(),
  time: text("time").notNull(),
  duration: integer("duration").notNull(), // in minutes
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull().references(() => players.id),
  trainingId: varchar("training_id").notNull().references(() => trainings.id),
  present: boolean("present").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull().references(() => players.id),
  amount: integer("amount").notNull(),
  subscriptionType: text("subscription_type").notNull(),
  dueDate: date("due_date").notNull(),
  paidDate: date("paid_date"),
  status: text("status").notNull().default("pending"), // paid, pending, overdue
  createdAt: timestamp("created_at").defaultNow(),
});

// Метрики игроков
export const playerMetrics = pgTable("player_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull().references(() => players.id),
  height: real("height"), // рост в см
  weight: real("weight"), // вес в кг
  bmi: real("bmi"), // ИМТ
  strength: integer("strength"), // сила (1-10)
  speed: real("speed"), // скорость (время на 20м)
  shootingAccuracy: integer("shooting_accuracy"), // точность бросков (%)
  jumpHeight: real("jump_height"), // высота прыжка в см
  recordDate: date("record_date").notNull(), // дата записи метрик
  notes: text("notes"), // заметки тренера
  createdAt: timestamp("created_at").defaultNow(),
});

// Цели игроков
export const playerGoals = pgTable("player_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerId: varchar("player_id").notNull().references(() => players.id),
  metricType: text("metric_type").notNull(), // height, weight, strength, speed, etc.
  targetValue: real("target_value").notNull(), // целевое значение
  currentValue: real("current_value"), // текущее значение
  targetDate: date("target_date").notNull(), // дата достижения цели
  description: text("description"), // описание цели
  status: text("status").notNull().default("active"), // active, achieved, cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

// Эталонные значения по возрасту и позиции
export const benchmarkValues = pgTable("benchmark_values", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ageMin: integer("age_min").notNull(), // минимальный возраст
  ageMax: integer("age_max").notNull(), // максимальный возраст
  position: text("position").notNull(), // позиция игрока
  metricType: text("metric_type").notNull(), // тип метрики
  minValue: real("min_value"), // минимальное значение нормы
  maxValue: real("max_value"), // максимальное значение нормы
  avgValue: real("avg_value"), // среднее значение
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  createdAt: true,
});

export const insertTrainingSchema = createInsertSchema(trainings).omit({
  id: true,
  createdAt: true,
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertPlayerMetricsSchema = createInsertSchema(playerMetrics).omit({
  id: true,
  createdAt: true,
});

export const insertPlayerGoalsSchema = createInsertSchema(playerGoals).omit({
  id: true,
  createdAt: true,
});

export const insertBenchmarkValuesSchema = createInsertSchema(benchmarkValues).omit({
  id: true,
  createdAt: true,
});

// Types
export type Group = typeof groups.$inferSelect;
export type InsertGroup = z.infer<typeof insertGroupSchema>;

export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;

export type Training = typeof trainings.$inferSelect;
export type InsertTraining = z.infer<typeof insertTrainingSchema>;

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type PlayerMetrics = typeof playerMetrics.$inferSelect;
export type InsertPlayerMetrics = z.infer<typeof insertPlayerMetricsSchema>;

export type PlayerGoals = typeof playerGoals.$inferSelect;
export type InsertPlayerGoals = z.infer<typeof insertPlayerGoalsSchema>;

export type BenchmarkValues = typeof benchmarkValues.$inferSelect;
export type InsertBenchmarkValues = z.infer<typeof insertBenchmarkValuesSchema>;
