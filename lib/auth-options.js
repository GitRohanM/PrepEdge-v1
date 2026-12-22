import { randomBytes } from 'node:crypto';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { logError, logWarn } from '@/lib/logger';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHubProvider({
      clientId:     process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],

  secret: process.env.NEXTAUTH_SECRET,

  callbacks: {
    async signIn({ user, account, profile }) {
      try {

        // Retrieve private primary email from GitHub if it's not set
        if (account?.provider === 'github' && (!user?.email || !user.email.includes('@')) && account?.access_token) {
          try {
            const emailRes = await fetch('https://api.github.com/user/emails', {
              headers: {
                Authorization: `Bearer ${account.access_token}`,
                'User-Agent': 'PrepEdge-NextAuth',
              },
            });
            if (emailRes.ok) {
              const emails = await emailRes.json();
              const primaryEmail = emails.find(e => e.primary) || emails.find(e => e.verified) || emails[0];
              if (primaryEmail?.email) {
                if (!user) user = {};
                user.email = primaryEmail.email;
              }
            }
          } catch (err) {

            logWarn('auth.oauth_github_email_error');
          }
        }

        // Fallback placeholder email if still missing
        if (!user?.email || !user.email.includes('@')) {
          if (profile?.login) {
            if (!user) user = {};
            user.email = `${profile.login.toLowerCase()}@github.placeholder`;
          } else {
            return false;
          }
        }

        await connectDB();
        let dbUser = await User.findOne({ email: user.email });

        if (!dbUser) {
          dbUser = await User.create({
            name:        user.name || profile?.login || 'User',
            email:       user.email,
            password:    randomBytes(32).toString('hex'),
            accountType: 'student',
            isVerified:  true,
            isActive:    true,
            provider:    account.provider,
            providerId:  account.providerAccountId,
            github:      account.provider === 'github' ? `https://github.com/${profile?.login}` : '',
          });
        } else {
          // Reject sign-in if account is disabled
          if (dbUser.isActive === false) {
            logWarn('auth.oauth_blocked_inactive');
            return false;
          }
          // OAuth providers verify email ownership; trust them only if not previously deactivated
          if (!dbUser.isVerified) {
            await User.updateOne({ _id: dbUser._id }, { $set: { isVerified: true } });
            dbUser.isVerified = true;
          }
        }

        // Attach to user object for jwt callback
        user.mongoId     = dbUser._id.toString();
        user.accountType = dbUser.accountType;
        user.isAdmin     = dbUser.isAdmin || false;
        user.role        = dbUser.role || '';
        return true;
      } catch (err) {
        logError('auth.oauth_signin_error');
        return false;
      }
    },

    async jwt({ token, user }) {
      if (user) {
        token.mongoId     = user.mongoId;
        token.accountType = user.accountType;
        token.isAdmin     = user.isAdmin;
        token.role        = user.role;
        token.email       = user.email;
      }
      if (!token.mongoId && token.email) {
        try {
          await connectDB();
          const dbUser = await User.findOne({ email: token.email }).select('_id accountType isAdmin role');
          if (dbUser) {
            token.mongoId     = dbUser._id.toString();
            token.accountType = dbUser.accountType;
            token.isAdmin     = dbUser.isAdmin || false;
            token.role        = dbUser.role || '';
          }
        } catch (err) {
          logWarn('auth.jwt_refresh_failed');
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.mongoId     = token.mongoId;
        session.user.accountType = token.accountType;
        session.user.isAdmin     = token.isAdmin;
        session.user.role        = token.role;
      }
      return session;
    },
  },

  pages: {
    signIn: '/login',
    error:  '/login',
  },

  session: { strategy: 'jwt' },
};
