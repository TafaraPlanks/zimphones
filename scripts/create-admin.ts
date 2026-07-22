import "dotenv/config";
import { getAdminAuth, setAdministratorClaim } from "@zimphones/firebase-admin";

const emailArg = process.argv
  .find((arg) => arg.startsWith("--email="))
  ?.split("=")[1];
const email = emailArg ?? process.env.INITIAL_ADMIN_EMAIL;
const password = process.env.INITIAL_ADMIN_PASSWORD;
if (!email)
  throw new Error(
    "Provide --email=admin@example.com or set INITIAL_ADMIN_EMAIL.",
  );

const auth = getAdminAuth();
let user;
try {
  user = await auth.getUserByEmail(email);
  console.log(`Using existing Firebase Authentication user: ${email}`);
} catch (error) {
  const code = (error as { code?: string }).code;
  if (code !== "auth/user-not-found") throw error;
  if (!password || password.length < 12)
    throw new Error(
      "Set INITIAL_ADMIN_PASSWORD to at least 12 characters for a new administrator. Do not place the password in source control.",
    );
  user = await auth.createUser({
    email,
    password,
    emailVerified: false,
    disabled: false,
  });
  console.log(`Created Firebase Authentication user: ${email}`);
}
await setAdministratorClaim(user.uid);
console.log(
  `Assigned the admin custom claim to ${email}. The user must sign in again or refresh their ID token.`,
);
