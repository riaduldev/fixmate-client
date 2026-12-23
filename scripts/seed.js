/**
 * Demo seed data for FixMate.
 *
 * Creates (idempotently - running it twice never duplicates anything):
 *   - 1 admin, 3 technicians and 2 customers through Better Auth sign-up,
 *     so the passwords really work,
 *   - 14 approved + available services covering all 7 categories,
 *   - bookings in every status (requested, accepted, in-progress, completed,
 *     rejected, cancelled),
 *   - a clearly-marked demo payment record for the paid completed booking.
 *
 * Requirements:
 *   - fix-mate-client/.env contains BETTER_AUTH_URL, MONGODB_URI,
 *     NEXT_PUBLIC_API_URL and the SEED_*_PASSWORD variables.
 *   - The client (port 3000) and the API server (port 5000) are running.
 *
 * Usage (from fix-mate-client/):
 *   node scripts/seed.js
 */

import path from "node:path";
import crypto from "node:crypto";
import dotenv from "dotenv";
import { MongoClient, ObjectId } from "mongodb";

// Always read fix-mate-client/.env, whatever directory the script is run from.
dotenv.config({ path: path.join(import.meta.dirname, "..", ".env") });

const CLIENT_URL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = "fixmate";

const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
const TECH_PASSWORD = process.env.SEED_TECH_PASSWORD;
const CUSTOMER_PASSWORD = process.env.SEED_CUSTOMER_PASSWORD;

// ---------------------------------------------------------------------------
// Demo data
// ---------------------------------------------------------------------------

const SEED_USERS = [
  {
    key: "admin",
    name: "Arif Chowdhury",
    email: "arif.chowdhury@fixmate.test",
    role: "admin",
    password: ADMIN_PASSWORD,
    phone: "+8801711000001",
    area: "Gulshan, Dhaka",
  },
  {
    key: "rakib",
    name: "Rakib Hasan",
    email: "rakib.hasan@fixmate.test",
    role: "technician",
    password: TECH_PASSWORD,
    phone: "+8801711000002",
    area: "Mirpur, Dhaka",
    specialty: "Smartphone & Laptop Repair",
    skills: ["Screen replacement", "Battery replacement", "Motherboard repair"],
    experience: 6,
    serviceAreas: ["Mirpur", "Uttara", "Dhanmondi"],
    isVerified: true,
  },
  {
    key: "sumaiya",
    name: "Sumaiya Akter",
    email: "sumaiya.akter@fixmate.test",
    role: "technician",
    password: TECH_PASSWORD,
    phone: "+8801711000003",
    area: "Dhanmondi, Dhaka",
    specialty: "Home Appliance Repair",
    skills: ["AC servicing", "Refrigerator repair", "Washing machine repair"],
    experience: 4,
    serviceAreas: ["Dhanmondi", "Mohammadpur", "Mirpur"],
    isVerified: true,
  },
  {
    key: "mehedi",
    name: "Mehedi Hasan",
    email: "mehedi.hasan@fixmate.test",
    role: "technician",
    password: TECH_PASSWORD,
    phone: "+8801711000004",
    area: "Agrabad, Chattogram",
    specialty: "Electrical & TV Repair",
    skills: ["TV repair", "Electrical wiring", "Appliance installation"],
    experience: 8,
    serviceAreas: ["Agrabad", "Zindabazar", "Sylhet"],
    isVerified: false,
  },
  {
    key: "nusrat",
    name: "Nusrat Jahan",
    email: "nusrat.jahan@fixmate.test",
    role: "customer",
    password: CUSTOMER_PASSWORD,
    phone: "+8801711000005",
    area: "Uttara, Dhaka",
  },
  {
    key: "tanvir",
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@fixmate.test",
    role: "customer",
    password: CUSTOMER_PASSWORD,
    phone: "+8801711000006",
    area: "Zindabazar, Sylhet",
  },
];

const SEED_SERVICES = [
  // Smartphone
  { key: "iphone-screen", title: "iPhone Screen Replacement", category: "Smartphone", price: 89, technician: "rakib", mode: "Shop Drop-off", area: "Mirpur, Dhaka", description: "Original-quality screen replacement for iPhone models, including a free diagnostics check." },
  { key: "samsung-battery", title: "Samsung Battery Replacement", category: "Smartphone", price: 35, technician: "sumaiya", mode: "Shop Drop-off", area: "Dhanmondi, Dhaka", description: "Genuine battery replacement for Samsung Galaxy phones with a 6-month warranty." },
  // Laptop & PC
  { key: "laptop-keyboard", title: "Laptop Keyboard Repair", category: "Laptop & PC", price: 55, technician: "mehedi", mode: "Home Visit", area: "Agrabad, Chattogram", description: "Fixes or replaces broken laptop keyboards, including stuck and unresponsive keys." },
  { key: "pc-virus", title: "PC Virus Removal & Cleanup", category: "Laptop & PC", price: 40, technician: "rakib", mode: "Home Visit", area: "Mirpur, Dhaka", description: "Malware removal, startup cleanup and a performance tune-up for Windows PCs." },
  // Air Conditioner
  { key: "ac-servicing", title: "AC Servicing & Gas Refill", category: "Air Conditioner", price: 75, technician: "sumaiya", mode: "Home Visit", area: "Dhanmondi, Dhaka", description: "Full AC servicing: filter cleaning, gas refill and cooling performance check." },
  { key: "ac-compressor", title: "AC Compressor Repair", category: "Air Conditioner", price: 150, technician: "mehedi", mode: "Home Visit", area: "Agrabad, Chattogram", description: "Diagnosis and repair of noisy or non-cooling AC compressors." },
  // Refrigerator
  { key: "fridge-cooling", title: "Refrigerator Cooling Fix", category: "Refrigerator", price: 60, technician: "rakib", mode: "Home Visit", area: "Mirpur, Dhaka", description: "Fixes weak cooling, ice build-up and thermostat problems in any fridge brand." },
  { key: "fridge-seal", title: "Fridge Door Seal Replacement", category: "Refrigerator", price: 30, technician: "sumaiya", mode: "Shop Drop-off", area: "Dhanmondi, Dhaka", description: "Replaces worn door gaskets so your fridge stops leaking cold air." },
  // TV
  { key: "tv-screen", title: "LED TV Screen Repair", category: "TV", price: 120, technician: "mehedi", mode: "Shop Drop-off", area: "Agrabad, Chattogram", description: "Panel and backlight repair for LED TVs with lines, flicker or a dark screen." },
  { key: "tv-sound", title: "TV Sound Board Repair", category: "TV", price: 45, technician: "rakib", mode: "Shop Drop-off", area: "Mirpur, Dhaka", description: "Repairs distorted or missing TV audio, including speaker and board checks." },
  // Washing Machine
  { key: "washing-motor", title: "Washing Machine Motor Repair", category: "Washing Machine", price: 70, technician: "sumaiya", mode: "Home Visit", area: "Dhanmondi, Dhaka", description: "Motor repair for washing machines that will not spin or drum properly." },
  { key: "washing-drain", title: "Washing Machine Drain Cleaning", category: "Washing Machine", price: 25, technician: "mehedi", mode: "Home Visit", area: "Agrabad, Chattogram", description: "Clears blocked drain filters and pumps so water drains out completely." },
  // Electrical
  { key: "wiring-check", title: "Home Wiring Inspection", category: "Electrical", price: 50, technician: "rakib", mode: "Home Visit", area: "Mirpur, Dhaka", description: "Safety inspection of home wiring, circuit breakers and earthing points." },
  { key: "fan-install", title: "Ceiling Fan Installation", category: "Electrical", price: 20, technician: "sumaiya", mode: "Home Visit", area: "Dhanmondi, Dhaka", description: "Safe installation or replacement of a ceiling fan, including new wiring." },
];

/**
 * One booking per entry. `finalStatus` is the status the booking should end
 * in; the script replays the real status transitions to reach it.
 */
const SEED_BOOKINGS = [
  { customer: "nusrat", service: "iphone-screen", finalStatus: "completed", paid: true, finalAmount: 99, issue: "The phone screen cracked after a drop and the touch does not work in the lower half." },
  { customer: "nusrat", service: "ac-servicing", finalStatus: "completed", paid: false, finalAmount: 85, issue: "The air conditioner is running but barely cooling the bedroom anymore." },
  { customer: "nusrat", service: "laptop-keyboard", finalStatus: "in-progress", issue: "Several keys on the laptop keyboard stopped responding after a spill." },
  { customer: "nusrat", service: "fridge-cooling", finalStatus: "requested", issue: "The refrigerator freezer works but the lower part stays warm." },
  { customer: "tanvir", service: "samsung-battery", finalStatus: "accepted", issue: "The phone battery drains from full to empty in about two hours." },
  { customer: "tanvir", service: "pc-virus", finalStatus: "rejected", issue: "The desktop is extremely slow and random browser pop-ups keep appearing." },
  { customer: "tanvir", service: "tv-screen", finalStatus: "cancelled", issue: "The TV shows vertical lines on the left side of the screen." },
  { customer: "tanvir", service: "washing-motor", finalStatus: "requested", issue: "The washing machine makes a loud noise and the drum does not spin." },
];

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function fail(message) {
  throw new Error(message);
}

/** GET/POST/PATCH JSON against the client (Better Auth) or the API server. */
async function requestJson(url, { method = "GET", cookie, body } = {}) {
  const headers = {};
  if (url.startsWith(CLIENT_URL)) headers.Origin = CLIENT_URL;
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  return { response, data };
}

/** Turn the Set-Cookie headers of a response into one Cookie header value. */
function cookieHeader(response) {
  return response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
}

function assertResponse(label, { response, data }) {
  if (!response.ok) {
    fail(`${label} failed (${response.status}): ${data?.message ?? "unknown error"}`);
  }
  return data;
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

async function signUpUser(user) {
  const result = await requestJson(`${CLIENT_URL}/api/auth/sign-up/email`, {
    method: "POST",
    body: {
      name: user.name,
      email: user.email,
      password: user.password,
      // The server only accepts "technician" here; admins are promoted below.
      ...(user.role === "technician" ? { role: "technician" } : {}),
    },
  });
  assertResponse(`sign-up ${user.email}`, result);
  return cookieHeader(result.response);
}

async function signInUser(user) {
  const result = await requestJson(`${CLIENT_URL}/api/auth/sign-in/email`, {
    method: "POST",
    body: { email: user.email, password: user.password },
  });
  assertResponse(`sign-in ${user.email}`, result);
  return cookieHeader(result.response);
}

async function seedUsers(db) {
  const users = {};

  for (const config of SEED_USERS) {
    const existing = await db.collection("user").findOne({ email: config.email });
    let cookie;

    if (existing) {
      cookie = await signInUser(config);
      console.log(`= user exists: ${config.email}`);
    } else {
      cookie = await signUpUser(config);
      console.log(`+ user created: ${config.email}`);
    }

    // Keep the role and profile fields in sync (Better Auth stores users in
    // the "user" collection; role is an additional field on that document).
    // Technician-only public profile fields are copied when configured.
    const profileFields = {};
    for (const key of ["specialty", "skills", "experience", "serviceAreas", "isVerified"]) {
      if (config[key] !== undefined) profileFields[key] = config[key];
    }
    await db.collection("user").updateOne(
      { email: config.email },
      {
        $set: {
          role: config.role,
          phone: config.phone,
          area: config.area,
          ...profileFields,
        },
      }
    );

    const document = await db.collection("user").findOne({ email: config.email });
    users[config.key] = { ...config, id: document._id.toString(), cookie };
  }

  return users;
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

async function seedServices(db, users) {
  const services = {};

  for (const config of SEED_SERVICES) {
    const technician = users[config.technician];
    const existing = await db
      .collection("services")
      .findOne({ title: config.title, technicianId: technician.id });

    if (existing) {
      services[config.key] = { id: existing._id.toString(), technician: config.technician };
      console.log(`= service exists: ${config.title}`);
      continue;
    }

    const created = assertResponse(
      `create service ${config.title}`,
      await requestJson(`${API_URL}/api/services`, {
        method: "POST",
        cookie: technician.cookie,
        body: {
          title: config.title,
          category: config.category,
          startingPrice: config.price,
          serviceMode: config.mode,
          serviceArea: config.area,
          description: config.description,
        },
      })
    );

    // Approve + keep it available so it shows on the public site.
    assertResponse(
      `approve service ${config.title}`,
      await requestJson(`${API_URL}/api/admin/services/${created.data.id}`, {
        method: "PATCH",
        cookie: users.admin.cookie,
        body: { approvalStatus: "approved", isAvailable: true },
      })
    );

    services[config.key] = { id: created.data.id, technician: config.technician };
    console.log(`+ service created: ${config.title}`);
  }

  return services;
}

// ---------------------------------------------------------------------------
// Bookings + demo payments
// ---------------------------------------------------------------------------

function preferredDate() {
  const date = new Date();
  date.setDate(date.getDate() + 3);
  return date.toISOString().slice(0, 10);
}

/** Replays the real status transitions so each guard still runs. */
async function advanceBooking(bookingId, targetStatus, technicianCookie, customerCookie, finalAmount) {
  const update = async (status, cookie, amount) => {
    assertResponse(
      `transition ${bookingId} -> ${status}`,
      await requestJson(`${API_URL}/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        cookie,
        body: amount === undefined ? { status } : { status, finalAmount: amount },
      })
    );
  };

  if (targetStatus === "accepted" || targetStatus === "in-progress" || targetStatus === "completed") {
    await update("accepted", technicianCookie);
  }
  if (targetStatus === "in-progress" || targetStatus === "completed") {
    await update("in-progress", technicianCookie);
  }
  if (targetStatus === "completed") {
    await update("completed", technicianCookie, finalAmount);
  }
  if (targetStatus === "rejected") {
    await update("rejected", technicianCookie);
  }
  if (targetStatus === "cancelled") {
    await update("cancelled", customerCookie);
  }
}

async function seedBookings(db, users, services) {
  for (const [index, config] of SEED_BOOKINGS.entries()) {
    const customer = users[config.customer];
    const service = services[config.service];

    const existing = await db
      .collection("bookings")
      .findOne({ customerEmail: customer.email, serviceId: service.id });
    if (existing) {
      console.log(`= booking exists: ${config.customer} / ${config.service}`);
      continue;
    }

    const technician = users[service.technician];
    const created = assertResponse(
      `create booking ${config.customer}/${config.service}`,
      await requestJson(`${API_URL}/api/bookings`, {
        method: "POST",
        cookie: customer.cookie,
        body: {
          serviceId: service.id,
          phone: customer.phone,
          address: `House ${10 + index}, Road 5, ${customer.area}`,
          preferredDate: preferredDate(),
          issueDescription: config.issue,
        },
      })
    );

    const bookingId = created.data.id;
    await advanceBooking(
      bookingId,
      config.finalStatus,
      technician.cookie,
      customer.cookie,
      config.finalAmount
    );
    console.log(`+ booking created: ${config.customer} / ${config.service} (${config.finalStatus})`);

    if (config.paid) {
      await saveDemoPayment(db, bookingId, config.finalAmount);
    }
  }
}

/**
 * Demo payment for a completed booking. Marked with demo: true and fake
 * stripe ids so nobody mistakes it for a real charge.
 */
async function saveDemoPayment(db, bookingId, amount) {
  const existing = await db.collection("payments").findOne({ bookingId });
  if (existing) {
    console.log(`= payment exists for booking ${bookingId}`);
    return;
  }

  const booking = await db
    .collection("bookings")
    .findOne({ _id: ObjectId.createFromHexString(bookingId) });
  const suffix = crypto.randomBytes(6).toString("hex");
  const paidAt = new Date();
  const payment = {
    bookingId,
    serviceTitle: booking.serviceTitle,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    technicianName: booking.technicianName,
    technicianEmail: booking.technicianEmail,
    amount,
    currency: "usd",
    transactionId: `pi_demo_${suffix}`,
    stripeSessionId: `cs_demo_${suffix}`,
    paymentStatus: "paid",
    paidAt,
    // Legacy id fields kept for existing queries.
    customerId: booking.customerId,
    technicianId: booking.technicianId,
    // Clearly marked as demo data.
    demo: true,
    seededBy: "scripts/seed.js",
    createdAt: paidAt,
  };

  await db.collection("payments").insertOne(payment);
  await db.collection("bookings").updateOne(
    { _id: booking._id },
    {
      $set: {
        paymentStatus: "paid",
        paidAt,
        stripeSessionId: payment.stripeSessionId,
        updatedAt: paidAt,
      },
    }
  );
  console.log(`+ demo payment saved for booking ${bookingId}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function checkConfiguration() {
  const missing = [
    ["MONGODB_URI", MONGODB_URI],
    ["SEED_ADMIN_PASSWORD", ADMIN_PASSWORD],
    ["SEED_TECH_PASSWORD", TECH_PASSWORD],
    ["SEED_CUSTOMER_PASSWORD", CUSTOMER_PASSWORD],
  ]
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length > 0) {
    fail(`Missing in fix-mate-client/.env: ${missing.join(", ")}`);
  }
}

async function main() {
  checkConfiguration();

  const mongo = new MongoClient(MONGODB_URI);
  await mongo.connect();
  const db = mongo.db(DB_NAME);

  try {
    console.log("Seeding FixMate demo data...\n");
    const users = await seedUsers(db);
    const services = await seedServices(db, users);
    await seedBookings(db, users, services);
    console.log("\nSeed complete. Sign in with the @fixmate.test accounts.");
  } finally {
    await mongo.close();
  }
}

main().catch((error) => {
  console.error(`\nSeed failed: ${error.message}`);
  process.exitCode = 1;
});
