// No Cloudflare import here, so the tests can run this file from Node.
export type Role = "rh" | "resto";
export const ROLES: Record<Role, string> = { rh: "RH", resto: "Restaurant" };
export const DUREE = 30 * 24 * 60 * 60;

type Codes = Record<Role, string | undefined>;

// The code is part of the key: changing it signs everyone out.
const cleDe = (code: string, secret: string) =>
  crypto.subtle.importKey("raw", new TextEncoder().encode(`${code}:${secret}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

/** Which access a typed code opens. A missing code on the server opens nothing. */
// shortcut: no limit on attempts, add a Cloudflare rate limit before real candidates.
export function roleDuCode(saisi: string, codes: Codes): Role | null {
  const code = saisi.trim().toLowerCase();
  return (Object.keys(ROLES) as Role[]).find((r) => code && codes[r] === code) ?? null;
}

/** "rh.1800000000.signature" */
export async function signerSession(role: Role, codes: Codes, secret: string, maintenant = Date.now()): Promise<string> {
  const texte = `${role}.${Math.floor(maintenant / 1000) + DUREE}`;
  const signature = await crypto.subtle.sign("HMAC", await cleDe(codes[role]!, secret), new TextEncoder().encode(texte));
  return `${texte}.${Array.from(new Uint8Array(signature), (o) => o.toString(16).padStart(2, "0")).join("")}`;
}

export async function lireSession(cookie: string | undefined, codes: Codes, secret: string, maintenant = Date.now()): Promise<Role | null> {
  const [, role, fin, hex] = /^(rh|resto)\.(\d+)\.([0-9a-f]{64})$/.exec(cookie ?? "") ?? [];
  const code = codes[role as Role];
  if (!code || Number(fin) * 1000 < maintenant) return null;
  const signature = Uint8Array.from(hex.match(/../g)!, (o) => parseInt(o, 16));
  const bonne = await crypto.subtle.verify("HMAC", await cleDe(code, secret), signature, new TextEncoder().encode(`${role}.${fin}`));
  return bonne ? (role as Role) : null;
}
