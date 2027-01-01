import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import { signAccessToken } from "@/lib/jwt";

// Issues a short-lived access token for the current BetterAuth session.
// The Express API verifies this token and then re-reads the user's role from
// MongoDB, so role changes apply immediately.
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return Response.json(
      { message: "প্রমাণীকরণ প্রয়োজন। অনুগ্রহ করে সাইন ইন করুন।" },
      { status: 401 }
    );
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
  };

  const { token, expiresAt } = signAccessToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return Response.json(
    { token, expiresAt },
    { headers: { "Cache-Control": "no-store" } }
  );
}
