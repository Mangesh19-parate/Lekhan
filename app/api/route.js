import { preview } from "../../lib/preview.js";
import mongoose from "mongoose";
import { randomBytes, createHash, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { NextResponse } from "next/server";
import { z } from "zod";
import catalog from "../../lib/catalog.json";
import { generate } from "../../lib/doc.js";
import { check } from "../../lib/forms.js";
export const runtime = "nodejs";
const hash = (x) => createHash("sha256").update(x).digest("hex");
const token = () => randomBytes(32).toString("hex");
const derive = (password, salt) => promisify(scrypt)(password, salt, 64);
const json = (data, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error, status = 400) => json({ error }, status);
const oid = (id) =>
  typeof id === "string" && /^[a-f0-9]{24}$/.test(id)
    ? new mongoose.Types.ObjectId(id)
    : null;
async function connect() {
  if (!process.env.MONGODB_URI) throw Error("Configure MONGODB_URI");
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 4000,
  });
  const db = mongoose.connection.db;
  const users = db.collection("users"),
    sessions = db.collection("sessions"),
    files = db.collection("records"),
    limits = db.collection("limits");
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    limits.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    files.createIndex({ owner: 1, updated: -1 }),
  ]);
  return { users, sessions, files, limits };
}
export async function POST(req) {
  if (
    !req.headers.get("content-type")?.startsWith("application/json") ||
    (req.headers.get("origin") &&
      new URL(req.headers.get("origin")).host !== req.headers.get("host"))
  )
    return fail("Invalid request", 403);
  if (+req.headers.get("content-length") > 250000)
    return fail("Request too large", 413);
  const body = await req.json().catch(() => null);
  if (!body || JSON.stringify(body).length > 250000)
    return fail("Invalid request");
  const { action, id, values } = body;
  try {
    const { users, sessions, files, limits } = await connect();
    const cookie = req.cookies.get("lekhan")?.value || "";
    const key = hash(cookie);
    if (action === "logout") {
      await sessions.deleteOne({ _id: key });
      const res = json({});
      res.cookies.delete("lekhan");
      return res;
    }
    if (["register", "login"].includes(action)) {
      const parsed = z
        .object({
          email: z.string().trim().email().max(254).toLowerCase(),
          password: z.string().min(10).max(128),
          name:
            action === "register"
              ? z.string().trim().min(2).max(80)
              : z.string().optional(),
        })
        .safeParse(body);
      if (!parsed.success)
        return fail("Use a valid email and a password of 10–128 characters.");
      const { email, password, name } = parsed.data;
      const attempts = await limits.findOneAndUpdate(
        { _id: hash(email + Math.floor(Date.now() / 600000)) },
        {
          $inc: { count: 1 },
          $setOnInsert: { expires: new Date(Date.now() + 600000) },
        },
        { upsert: true, returnDocument: "after" },
      );
      if (attempts.count > 12)
        return fail("Wait 10 minutes before trying again.", 429);
      let user = await users.findOne({ email });
      if (action === "register") {
        if (user) return fail("Email already registered.");
        const salt = token(),
          passwordHash = (await derive(password, salt)).toString("hex");
        user = { name, email, salt, passwordHash, created: new Date() };
        await users.insertOne(user);
      } else {
        const digest = await derive(password, user?.salt || token());
        if (
          !user ||
          !timingSafeEqual(digest, Buffer.from(user.passwordHash, "hex"))
        )
          return fail("Email or password incorrect.", 401);
      }
      const session = token(),
        maxAge = 36000;
      await sessions.insertOne({
        _id: hash(session),
        owner: user._id,
        expires: new Date(Date.now() + 1000 * maxAge),
      });
      const res = json({ name: user.name });
      res.cookies.set("lekhan", session, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.COOKIE_SECURE !== "false",
        path: "/",
        maxAge,
      });
      return res;
    }
    const session = await sessions.findOne({
      _id: key,
      expires: { $gt: new Date() },
    });
    if (!session) return fail("Please sign in.", 401);
    const owner = session.owner;
    if (action === "home") {
      const user = await users.findOne({ _id: owner });
      const records = await files
        .find({ owner }, { projection: { data: 0, values: 0 } })
        .sort({ updated: -1 })
        .toArray();
      return json({ name: user.name, records, catalog });
    }
    if (["open", "download", "delete", "preview"].includes(action)) {
      const where = { _id: oid(id), owner };
      if (action === "delete") {
        await files.deleteOne(where);
        return json({});
      }
      const record = await files.findOne(where);
      if (!record) return fail("Document unavailable.", 404);
      if (action === "open") {
        delete record.data;
        return json(record);
      }
      if (!record.data) return fail("Generate this draft first.");
      if (action === "preview") {
        try {
          return new Response(
            new Uint8Array(await preview(record.data.buffer)),
            {
              headers: {
                "Content-Type": "application/pdf",
                "Cache-Control": "private, no-store",
              },
            },
          );
        } catch {
          return fail(
            "Preview needs LibreOffice on the server. Download DOCX to check it in Word.",
            503,
          );
        }
      }
      return new Response(new Uint8Array(record.data.buffer), {
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "Content-Disposition":
            'attachment; filename="' + record.template + '.docx"',
          "Cache-Control": "private, no-store",
        },
      });
    }
    const t = catalog.find((t) => t.id === body.template);
    if (!t || !["save", "generate"].includes(action))
      return fail("Unknown document");
    const error = check(t, values, action === "save");
    if (error) return fail(error);
    const record = {
      owner,
      template: t.id,
      values,
      updated: new Date(),
      draft: action === "save",
      legacy: !!body.legacy,
      name:
        String(body.name || t.name)
          .trim()
          .slice(0, 140) || t.name,
    };
    if (!record.draft) {
      try {
        record.data = generate(t, values, record.legacy);
      } catch (e) {
        return fail(
          e.message === "Unsupported glyph"
            ? "Unsupported Kruti glyph. Check text or select Unicode."
            : "Could not fill this template. Review all entries.",
          422,
        );
      }
    }
    if (record.draft && id) {
      const result = await files.updateOne(
        { _id: oid(id), owner, draft: true },
        { $set: record },
      );
      if (!result.matchedCount) return fail("Draft unavailable.", 404);
      return json({ id });
    }
    const inserted = await files.insertOne(record);
    return json({ id: inserted.insertedId });
  } catch (e) {
    if (e.code === 11000) return fail("Already registered.");
    return fail("Database unavailable. Check MongoDB and retry.", 503);
  }
}
