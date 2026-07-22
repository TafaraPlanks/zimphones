import "dotenv/config";
import { getAdminDb } from "@zimphones/firebase-admin";

if (
  process.env.APP_ENV === "production" ||
  process.env.NODE_ENV === "production"
) {
  throw new Error("Refusing to clear data in a production environment.");
}
const db = getAdminDb();
const collections = [
  "orders",
  "offers",
  "phoneModels",
  "settings",
  "auditLogs",
  "serverRateLimits",
];
for (const name of collections) {
  let snapshot = await db.collection(name).limit(400).get();
  let count = 0;
  while (!snapshot.empty) {
    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    count += snapshot.size;
    snapshot = await db.collection(name).limit(400).get();
  }
  console.log(`Cleared ${count} document(s) from ${name}.`);
}
