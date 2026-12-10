import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.BETTER_AUTH_DB_URL as string);
const db = client.db("haterKache");

export const auth = betterAuth({
  trustedOrigins: [
    "http://localhost:3000",
    "https://hater-kache-client.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
    // The project requirement is a minimum of 6 characters.
    minPasswordLength: 6,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Admin accounts are created manually in the database, never
          // through sign-up. Anyone asking for "admin" becomes a customer.
          if (user.role === "admin") {
            return {
              data: {
                ...user,
                role: "customer",
              },
            };
          }
        },
      },
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "technician", "admin"],
        required: false,
        defaultValue: "customer",
        input: true,
      },
      phone: {
        type: "string",
        required: false,
      },
      area: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
