import jwt from "jsonwebtoken";

const ISSUER = "fixmate";
const AUDIENCE = "fixmate-api";

export type AccessTokenInput = {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
};

export function signAccessToken(
  user: AccessTokenInput,
  expiresInSeconds = 60 * 60
) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured on the client server.");
  }

  const token = jwt.sign(
    {
      email: user.email,
      name: user.name || "",
      role: user.role || "customer",
    },
    secret,
    {
      algorithm: "HS256",
      subject: user.id,
      issuer: ISSUER,
      audience: AUDIENCE,
      expiresIn: expiresInSeconds,
    }
  );

  return {
    token,
    expiresAt: Date.now() + expiresInSeconds * 1000,
  };
}
