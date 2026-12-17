import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const OWNER_EMAIL = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  callbacks: {
    signIn({ profile }) {
      const email = profile?.email?.toLowerCase();
      return (
        OWNER_EMAIL !== "" &&
        profile?.email_verified === true &&
        email === OWNER_EMAIL
      );
    },
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
});
