import { pgTable, serial, varchar, text, integer, timestamp, pgEnum, boolean, real, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roleEnum = pgEnum("role", ["student", "recruiter"]);
export const testStatusEnum = pgEnum("test_status", ["active", "past", "upcoming"]);
export const submissionStatusEnum = pgEnum("submission_status", ["Passed", "Flagged", "Error"]);
export const recruiterDecisionEnum = pgEnum("recruiter_decision", ["pending", "confirmed", "dismissed"]);

export const usersTable = pgTable("users", {
  userID: serial("userID").primaryKey(),
  first_name: varchar("first_name", { length: 100 }),
  last_name: varchar("last_name", { length: 100 }),
  email: varchar("email", { length: 100 }).unique().notNull(),
  password: varchar("password", { length: 255 }).notNull(),
  role: roleEnum("role").notNull(),
});

export const testsTable = pgTable("tests", {
  testID: serial("testID").primaryKey(),
  title: varchar("title", { length: 255 }),
  duration: integer("duration").notNull(),
  recruiterID: integer("recruiterID").references(() => usersTable.userID),
  startTime: timestamp("startTime"),
  endTime: timestamp("endTime"),
  status: testStatusEnum("status").default("upcoming"),
}, (t) => [index("tests_recruiter_idx").on(t.recruiterID)]);

export const testQuestionsTable = pgTable("test_questions", {
  questionID: serial("questionID").primaryKey(),
  testID: integer("testID").notNull().references(() => testsTable.testID),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  inputFormat: text("inputFormat"),
  outputFormat: text("outputFormat"),
  constraints: text("constraints"),
  points: integer("points").default(10),
}, (t) => [index("questions_test_idx").on(t.testID)]);

export const questionTestCasesTable = pgTable("question_test_cases", {
  testCaseID: serial("testCaseID").primaryKey(),
  questionID: integer("questionID").references(() => testQuestionsTable.questionID),
  input_data: text("input_data"),
  expected_output: text("expected_output"),
  is_hidden: boolean("is_hidden").default(false),
});

export const submissionsTable = pgTable("submissions", {
  submissionID: serial("submissionID").primaryKey(),
  testID: integer("testID").references(() => testsTable.testID),
  questionID: integer("questionID").references(() => testQuestionsTable.questionID),
  studentEmail: varchar("studentEmail", { length: 255 }),
  code: text("code"),
  score: integer("score"),
  language: varchar("language", { length: 50 }).default("python"),
  similarityScore: real("similarityScore").default(0),
  aiDetectionConfidence: real("aiDetectionConfidence").default(0),
  status: submissionStatusEnum("status").default("Passed"),
  suspectedTool: varchar("suspectedTool", { length: 255 }).default("None"),
  matchedSources: text("matchedSources").default(""),
  recruiterDecision: recruiterDecisionEnum("recruiterDecision").default("pending"),
  submitted_at: timestamp("submitted_at").defaultNow(),
}, (t) => [
  index("submissions_test_idx").on(t.testID),
  index("submissions_email_idx").on(t.studentEmail),
]);

export const insertUserSchema = createInsertSchema(usersTable).omit({ userID: true });
export const insertTestSchema = createInsertSchema(testsTable).omit({ testID: true });
export const insertQuestionSchema = createInsertSchema(testQuestionsTable).omit({ questionID: true });
export const insertSubmissionSchema = createInsertSchema(submissionsTable).omit({ submissionID: true, submitted_at: true });

export type User = typeof usersTable.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Test = typeof testsTable.$inferSelect;
export type Question = typeof testQuestionsTable.$inferSelect;
export type Submission = typeof submissionsTable.$inferSelect;
