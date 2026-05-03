/**
 * NextAuth.js Configuration - Google OAuth Implementation
 * Path: pages/api/auth/[...nextauth].js
 * 
 * Handles Google OAuth login/logout and session management
 */

import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],

  pages: {
    signIn: '/login',
    error: '/login',
  },

  callbacks: {
    /**
     * Called when JWT is created or updated
     * Adds user info and backend token to token
     */
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.image = user.image;
        // Capture backend JWT token from signIn callback
        if (user.backendToken) {
          token.backendToken = user.backendToken;
        }
      }
      if (account) {
        token.accessToken = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },

    /**
     * Called when session is accessed
     * Adds token data to session.user
     */
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.image = token.image;
        session.accessToken = token.accessToken;
        // Expose backend JWT token on session for axios interceptor
        session.backendToken = token.backendToken;
      }
      return session;
    },

    /**
     * Called on successful sign in
     * Backend integration point for user creation
     */
    async signIn({ user, account, profile, email, credentials }) {
      try {
        // Call backend to create/update user
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/google-signin`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: user.email,
              name: user.name,
              image: user.image,
              googleId: user.id,
            }),
          }
        );

        if (!response.ok) {
          console.error('Backend sign-in failed:', await response.text());
          return false;
        }

        const data = await response.json();
        // Store backend token in user object for later use
        user.backendToken = data.data?.token;
        return true;
      } catch (error) {
        console.error('NextAuth sign-in error:', error);
        return false;
      }
    },

    /**
     * Called when user redirects after signin/signout
     * Control navigation flow
     */
    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // 24 hours
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET,
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  events: {
    async signIn({ user, account, profile, isNewUser }) {
      console.log(`User signed in: ${user.email}`);
    },
    async signOut({ token }) {
      console.log(`User signed out`);
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
