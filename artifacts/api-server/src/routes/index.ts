import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import {
  usersTable,
  testsTable,
  testQuestionsTable,
  questionTestCasesTable,
  submissionsTable,
} from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";
import { winnowingSimilarity } from "../algorithms/winnowing.js";
import { cosineSimilarity } from "../algorithms/cosine.js";
import { detectAI } from "../algorithms/aiDetector.js";
import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

const router = Router();

// ─────────────────────── HEALTH ───────────────────────
router.get("/healthz", (_req, res) => {
  res.json({ status: "ok" });
});

// ─────────────────────── AUTH ───────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Missing email or password" });
    }

    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (users.length === 0) {
      return res.status(401).json({ error: "Invalid credentials", Login: false });
    }

    const user = users[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials", Login: false });
    }

    res.json({
      Login: true,
      role: user.role,
      name: `${user.first_name} ${user.last_name}`,
      email: user.email,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, password, role } = req.body;
    if (!firstName || !lastName || !email || !password || !role) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const existing = await db
      .select({ email: usersTable.email })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);
    await db.insert(usersTable).values({
      first_name: firstName,
      last_name: lastName,
      email,
      password: hashed,
      role: role as "student" | "recruiter",
    });

    res.status(201).json({ success: true, message: "User created" });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/user/:email", async (req, res) => {
  try {
    const users = await db
      .select({
        userID: usersTable.userID,
        name: usersTable.first_name,
        email: usersTable.email,
        role: usersTable.role,
      })
      .from(usersTable)
      .where(eq(usersTable.email, req.params.email))
      .limit(1);

    if (users.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(users[0]);
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─────────────────────── RECRUITER ───────────────────────
router.get("/recruiter/tests/:email", async (req, res) => {
  try {
    const user = await db
      .select({ userID: usersTable.userID })
      .from(usersTable)
      .where(eq(usersTable.email, req.params.email))
      .limit(1);

    if (user.length === 0) return res.json([]);

    const tests = await db
      .select()
      .from(testsTable)
      .where(eq(testsTable.recruiterID, user[0].userID));

    const now = new Date();
    const enriched = tests.map((t) => {
      let status: string = t.status ?? "upcoming";
      if (t.startTime && t.endTime) {
        if (now < t.startTime) status = "upcoming";
        else if (now > t.endTime) status = "past";
        else status = "active";
      }
      return {
        testID: t.testID,
        title: t.title,
        duration: t.duration,
        startTime: t.startTime?.toISOString(),
        endTime: t.endTime?.toISOString(),
        status,
      };
    });

    res.json(enriched);
  } catch (err) {
    console.error("Recruiter tests error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/create-contest", async (req, res) => {
  try {
    const { title, duration, startTime, endTime, recruiterEmail, questions } = req.body;

    const user = await db
      .select({ userID: usersTable.userID })
      .from(usersTable)
      .where(eq(usersTable.email, recruiterEmail))
      .limit(1);

    if (user.length === 0) {
      return res.status(404).json({ error: "Recruiter not found" });
    }

    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);
    let status: "upcoming" | "active" | "past" = "upcoming";
    if (now >= start && now <= end) status = "active";
    else if (now > end) status = "past";

    const [newTest] = await db
      .insert(testsTable)
      .values({
        title,
        duration,
        recruiterID: user[0].userID,
        startTime: start,
        endTime: end,
        status,
      })
      .returning({ testID: testsTable.testID });

    if (Array.isArray(questions)) {
      for (const q of questions) {
        const [newQuestion] = await db
          .insert(testQuestionsTable)
          .values({
            testID: newTest.testID,
            title: q.qTitle || q.title,
            description: q.description,
            inputFormat: q.inputFormat,
            outputFormat: q.outputFormat,
            constraints: q.constraints,
            points: q.points ?? 10,
          })
          .returning({ questionID: testQuestionsTable.questionID });

        if (Array.isArray(q.testCases)) {
          for (const tc of q.testCases) {
            await db.insert(questionTestCasesTable).values({
              questionID: newQuestion.questionID,
              input_data: tc.input,
              expected_output: tc.output,
              is_hidden: tc.isHidden ?? false,
            });
          }
        }
      }
    }

    res.json({ success: true, message: "Contest created", testID: newTest.testID });
  } catch (err) {
    console.error("Create contest error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/contest-details/:testID", async (req, res) => {
  try {
    const testID = parseInt(req.params.testID, 10);

    const tests = await db
      .select()
      .from(testsTable)
      .where(eq(testsTable.testID, testID))
      .limit(1);

    if (tests.length === 0) {
      return res.status(404).json({ error: "Contest not found" });
    }

    const t = tests[0];
    const questions = await db
      .select({ questionID: testQuestionsTable.questionID })
      .from(testQuestionsTable)
      .where(eq(testQuestionsTable.testID, testID));

    const submissions = await db
      .select({
        similarityScore: submissionsTable.similarityScore,
        email: submissionsTable.studentEmail,
      })
      .from(submissionsTable)
      .where(eq(submissionsTable.testID, testID));

    const uniqueStudents = new Set(submissions.map((s) => s.email));
    const avgPlagiarism =
      submissions.length > 0
        ? submissions.reduce((sum, s) => sum + (s.similarityScore ?? 0), 0) /
          submissions.length
        : 0;

    const now = new Date();
    let status = t.status ?? "upcoming";
    if (t.startTime && t.endTime) {
      if (now < t.startTime) status = "upcoming";
      else if (now > t.endTime) status = "past";
      else status = "active";
    }

    res.json({
      testID: t.testID,
      title: t.title,
      duration: t.duration,
      startTime: t.startTime?.toISOString(),
      endTime: t.endTime?.toISOString(),
      status,
      studentCount: uniqueStudents.size,
      questionCount: questions.length,
      avgPlagiarism: Math.round(avgPlagiarism * 100) / 100,
    });
  } catch (err) {
    console.error("Contest details error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/contest-questions/:testID", async (req, res) => {
  try {
    const testID = parseInt(req.params.testID, 10);

    const questions = await db
      .select()
      .from(testQuestionsTable)
      .where(eq(testQuestionsTable.testID, testID));

    const result = await Promise.all(
      questions.map(async (q) => {
        const cases = await db
          .select()
          .from(questionTestCasesTable)
          .where(
            and(
              eq(questionTestCasesTable.questionID, q.questionID),
              eq(questionTestCasesTable.is_hidden, false)
            )
          )
          .limit(1);

        const sample = cases[0];
        return {
          questionID: q.questionID,
          testID: q.testID,
          title: q.title,
          description: q.description,
          inputFormat: q.inputFormat,
          outputFormat: q.outputFormat,
          constraints: q.constraints,
          points: q.points,
          sample_input: sample?.input_data ?? "",
          sample_output: sample?.expected_output ?? "",
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error("Contest questions error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/contest-reports/:testID", async (req, res) => {
  try {
    const testID = parseInt(req.params.testID, 10);

    const subs = await db
      .select()
      .from(submissionsTable)
      .where(eq(submissionsTable.testID, testID));

    const result = await Promise.all(
      subs.map(async (s) => {
        const users = await db
          .select({
            first_name: usersTable.first_name,
            last_name: usersTable.last_name,
          })
          .from(usersTable)
          .where(eq(usersTable.email, s.studentEmail ?? ""))
          .limit(1);

        const u = users[0];
        return {
          submissionID: s.submissionID,
          studentEmail: s.studentEmail,
          first_name: u?.first_name ?? "",
          last_name: u?.last_name ?? "",
          similarityScore: s.similarityScore ?? 0,
          aiDetectionConfidence: s.aiDetectionConfidence ?? 0,
          status: s.status ?? "Passed",
          suspectedTool: s.suspectedTool ?? "None",
          matchedSources: s.matchedSources ?? "",
          recruiterDecision: s.recruiterDecision ?? "pending",
          code: s.code ?? "",
          submitted_at: s.submitted_at?.toISOString(),
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error("Contest reports error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/plagiarism/:submissionID/decision", async (req, res) => {
  try {
    const submissionID = parseInt(req.params.submissionID, 10);
    const { decision } = req.body;

    if (!["confirmed", "dismissed"].includes(decision)) {
      return res.status(400).json({ error: "Decision must be 'confirmed' or 'dismissed'" });
    }

    await db
      .update(submissionsTable)
      .set({ recruiterDecision: decision as "confirmed" | "dismissed" })
      .where(eq(submissionsTable.submissionID, submissionID));

    res.json({ success: true, message: "Decision recorded" });
  } catch (err) {
    console.error("Plagiarism decision error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─────────────────────── STUDENT ───────────────────────
router.post("/verify-contest", async (req, res) => {
  try {
    const { link } = req.body;
    const match = String(link).match(/(\d+)$/);
    if (!match) {
      return res.json({ success: false, contestId: null });
    }
    const contestId = parseInt(match[1], 10);

    const tests = await db
      .select({ testID: testsTable.testID })
      .from(testsTable)
      .where(eq(testsTable.testID, contestId))
      .limit(1);

    if (tests.length === 0) {
      return res.json({ success: false, contestId: null });
    }

    res.json({ success: true, contestId });
  } catch (err) {
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/test-questions/:testID", async (req, res) => {
  try {
    const testID = parseInt(req.params.testID, 10);

    const questions = await db
      .select()
      .from(testQuestionsTable)
      .where(eq(testQuestionsTable.testID, testID));

    const result = await Promise.all(
      questions.map(async (q) => {
        const cases = await db
          .select()
          .from(questionTestCasesTable)
          .where(
            and(
              eq(questionTestCasesTable.questionID, q.questionID),
              eq(questionTestCasesTable.is_hidden, false)
            )
          )
          .limit(1);

        const sample = cases[0];
        return {
          questionID: q.questionID,
          title: q.title,
          problem_statement: q.description ?? "",
          constraints: q.constraints ?? "",
          sample_input: sample?.input_data ?? "",
          sample_output: sample?.expected_output ?? "",
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error("Test questions error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

function runCodeInSandbox(
  code: string,
  language: string,
  input: string
): { output: string; error: string } {
  const tmpDir = os.tmpdir();
  let filename = "";

  try {
    let cmd = "";
    switch (language.toLowerCase()) {
      case "python":
      case "python3": {
        filename = path.join(tmpDir, `sub_${Date.now()}.py`);
        fs.writeFileSync(filename, code);
        cmd = `echo ${JSON.stringify(input)} | timeout 5 python3 ${filename} 2>&1`;
        break;
      }
      case "javascript":
      case "nodejs": {
        filename = path.join(tmpDir, `sub_${Date.now()}.js`);
        fs.writeFileSync(filename, code);
        cmd = `echo ${JSON.stringify(input)} | timeout 5 node ${filename} 2>&1`;
        break;
      }
      case "java": {
        const className = (code.match(/public\s+class\s+(\w+)/) || [])[1] || "Solution";
        filename = path.join(tmpDir, `${className}_${Date.now()}.java`);
        fs.writeFileSync(filename, code);
        cmd = `cd ${tmpDir} && javac ${filename} && echo ${JSON.stringify(input)} | timeout 5 java -cp ${tmpDir} ${className} 2>&1`;
        break;
      }
      case "c++":
      case "cpp": {
        const ts = Date.now();
        const srcFile = path.join(tmpDir, `sub_${ts}.cpp`);
        const outFile = path.join(tmpDir, `sub_${ts}`);
        filename = srcFile;
        fs.writeFileSync(srcFile, code);
        cmd = `g++ -o ${outFile} ${srcFile} && echo ${JSON.stringify(input)} | timeout 5 ${outFile} 2>&1`;
        break;
      }
      default:
        return { output: "", error: `Unsupported language: ${language}` };
    }

    const output = execSync(cmd, { timeout: 10000, encoding: "utf8" }).trim();
    return { output, error: "" };
  } catch (err: any) {
    const output = (err.stdout ?? "").trim();
    const error = (err.stderr ?? err.message ?? "Runtime error").trim();
    return { output, error };
  } finally {
    if (filename && fs.existsSync(filename)) {
      try { fs.unlinkSync(filename); } catch {}
    }
  }
}

router.post("/run-code", async (req, res) => {
  try {
    const { code, questionID, language } = req.body;

    const cases = await db
      .select()
      .from(questionTestCasesTable)
      .where(
        and(
          eq(questionTestCasesTable.questionID, questionID),
          eq(questionTestCasesTable.is_hidden, false)
        )
      );

    if (cases.length === 0) {
      return res.json({ results: [{ status: "No test cases found", userOutput: "", expected: "" }] });
    }

    const results = cases.map((tc) => {
      const { output, error } = runCodeInSandbox(code, language, tc.input_data ?? "");
      const actual = output.trim();
      const expected = (tc.expected_output ?? "").trim();
      const passed = actual === expected;

      return {
        status: error
          ? `Error: ${error.slice(0, 200)}`
          : passed
          ? "Passed"
          : "Wrong Answer",
        userOutput: actual,
        expected,
      };
    });

    res.json({ results });
  } catch (err) {
    console.error("Run code error:", err);
    res.status(500).json({ error: "Code execution failed" });
  }
});

async function analyzePlagiarism(
  code: string,
  testID: number,
  studentEmail: string
): Promise<{
  similarityScore: number;
  aiConfidence: number;
  status: "Passed" | "Flagged";
  suspectedTool: string;
}> {
  const others = await db
    .select({ code: submissionsTable.code, email: submissionsTable.studentEmail })
    .from(submissionsTable)
    .where(eq(submissionsTable.testID, testID));

  let maxSimilarity = 0;
  for (const other of others) {
    if (other.email === studentEmail || !other.code) continue;
    const w = winnowingSimilarity(code, other.code);
    const c = cosineSimilarity(code, other.code);
    const combined = w * 0.6 + c * 0.4;
    if (combined > maxSimilarity) maxSimilarity = combined;
  }

  const aiResult = detectAI(code);
  const similarityPct = Math.round(maxSimilarity * 100);
  const aiPct = Math.round(aiResult.confidence * 100);
  const isFlagged = similarityPct > 60 || aiPct > 60;

  return {
    similarityScore: similarityPct,
    aiConfidence: aiPct,
    status: isFlagged ? "Flagged" : "Passed",
    suspectedTool: aiResult.suspectedTool,
  };
}

router.post("/final-submission", async (req, res) => {
  try {
    const { contestId, email, submissions, language } = req.body;

    if (!contestId || !email || !submissions) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const submissionEntries = Object.entries(submissions) as [string, string][];

    for (const [questionID, code] of submissionEntries) {
      if (!code || !code.trim()) continue;

      const qID = parseInt(questionID, 10);
      const plagiarism = await analyzePlagiarism(code, contestId, email);

      await db.insert(submissionsTable).values({
        testID: contestId,
        questionID: qID,
        studentEmail: email,
        code,
        language: language ?? "python",
        score: 0,
        similarityScore: plagiarism.similarityScore,
        aiDetectionConfidence: plagiarism.aiConfidence,
        status: plagiarism.status,
        suspectedTool: plagiarism.suspectedTool,
        matchedSources: "",
        recruiterDecision: "pending",
      });
    }

    res.json({ success: true, message: "Submission recorded and analyzed" });
  } catch (err) {
    console.error("Final submission error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/student-submissions/:email", async (req, res) => {
  try {
    const subs = await db
      .select({
        submissionID: submissionsTable.submissionID,
        testID: submissionsTable.testID,
        language: submissionsTable.language,
        similarity_score: submissionsTable.similarityScore,
        ai_confidence: submissionsTable.aiDetectionConfidence,
        status: submissionsTable.status,
        created_at: submissionsTable.submitted_at,
      })
      .from(submissionsTable)
      .where(eq(submissionsTable.studentEmail, req.params.email));

    const result = await Promise.all(
      subs.map(async (s) => {
        const tests = await db
          .select({ title: testsTable.title })
          .from(testsTable)
          .where(eq(testsTable.testID, s.testID ?? 0))
          .limit(1);

        return {
          submissionID: s.submissionID,
          testTitle: tests[0]?.title ?? "Unknown Test",
          language: s.language,
          similarity_score: s.similarity_score ?? 0,
          ai_confidence: s.ai_confidence ?? 0,
          status: s.status,
          created_at: s.created_at?.toISOString(),
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error("Student submissions error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
