import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/* Eén wachtwoord voor het beheerscherm, in de omgevingsvariabele ADMIN_PASSWORD.
   Na het inloggen krijgt de browser een ondertekend cookie dat 30 dagen geldt.
   Het wachtwoord wijzigen maakt alle bestaande sessies ongeldig. */
const NAME = "stc-admin";
const DAGEN = 30;
const pw = () => process.env.ADMIN_PASSWORD || "";
const sign = (exp: string) => createHmac("sha256", pw()).update(`${NAME}:${exp}`).digest("hex");
const same = (a: string, b: string) => {
  const x = createHash("sha256").update(a).digest(),
    y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};

export const hasPassword = () => pw().length >= 8;
export const checkPassword = (input: string) => hasPassword() && same(input, pw());

export async function isAdmin() {
  if (!hasPassword()) return false;
  const v = (await cookies()).get(NAME)?.value || "";
  const [exp, sig] = v.split(".");
  return !!exp && !!sig && +exp > Date.now() && same(sig, sign(exp));
}

export async function startSession() {
  const exp = String(Date.now() + DAGEN * 864e5);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAGEN * 86400,
  });
}
export async function endSession() {
  (await cookies()).delete(NAME);
}
