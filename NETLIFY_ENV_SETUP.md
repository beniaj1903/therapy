# Netlify Environment Variables Setup

This guide explains how to configure environment variables in Netlify for your Therapy Management App.

## Required Environment Variables

You need to set the following environment variables in Netlify:

### 1. Database Configuration (Turso)

```
DATABASE_URL=libsql://therapy-db-beniaj1903.aws-us-east-1.turso.io
DATABASE_AUTH_TOKEN=eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NjYxMzkwMzgsImlkIjoiYjBiYmQ5NWYtNmJiNC00MDkzLTg2YzQtZTM4NGI1MmM5YTIzIiwicmlkIjoiYWM5NDU1ODAtMjNkNS00ZGEwLWFlODctMTllNGNjOThhMGJjIn0.pS-vqmIUpEbckw5GtCj3jigtpRbsuL-GxV1AfTcu_swaGKOI-eFseAHE6KHXAYvSNkOkeD6dMFcY5yd3ywMsAg
```

### 2. OpenAI API Configuration

```
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_ASSISTANT_ID=your-openai-assistant-id-here
```

## How to Set Environment Variables in Netlify

### Via Netlify Web UI

1. Go to your Netlify dashboard
2. Select your site (therapy app)
3. Go to **Site settings** → **Environment variables**
4. Click **Add a variable**
5. Add each variable:
   - **Key**: `DATABASE_URL`
   - **Value**: `libsql://therapy-db-beniaj1903.aws-us-east-1.turso.io`
   - **Scopes**: All scopes (Production, Deploy previews, Branch deploys)
6. Repeat for all variables listed above

### Via Netlify CLI

Alternatively, you can use the Netlify CLI:

```bash
# Set DATABASE_URL
netlify env:set DATABASE_URL "libsql://therapy-db-beniaj1903.aws-us-east-1.turso.io"

# Set DATABASE_AUTH_TOKEN
netlify env:set DATABASE_AUTH_TOKEN "your-token-here"

# Set OpenAI API Key
netlify env:set OPENAI_API_KEY "your-key-here"

# Set OpenAI Assistant ID
netlify env:set OPENAI_ASSISTANT_ID "your-id-here"
```

## Verifying Environment Variables

After setting the variables:

1. Trigger a new deploy in Netlify
2. Check the deploy logs for any environment variable errors
3. The app should now connect to Turso successfully

## Database Setup

The Turso database schema has already been synced. If you need to resync:

```bash
# Run locally with your .env file configured
npm run db:sync
```

## Troubleshooting

### "Page Not Found" Error

If you're seeing a "Page Not Found" error:
- ✅ Ensure all environment variables are set correctly
- ✅ Check that DATABASE_URL starts with `libsql://`
- ✅ Verify DATABASE_AUTH_TOKEN is the full JWT token
- ✅ Make sure the build completed successfully in Netlify

### Database Connection Errors

If you see database connection errors:
1. Run the test script locally:
   ```bash
   npm run db:test
   ```
2. Check that the Turso database is accessible
3. Verify the auth token hasn't expired
4. Check Netlify deploy logs for specific error messages

### Build Errors

If the build fails:
- Check the Netlify build logs
- Ensure `output: 'standalone'` is set in `next.config.ts`
- Verify all dependencies are in `package.json`

## Local Development

For local development, copy your `.env` file with the production values:

```bash
# .env
DATABASE_URL="libsql://therapy-db-beniaj1903.aws-us-east-1.turso.io"
DATABASE_AUTH_TOKEN="your-token-here"
OPENAI_API_KEY="your-key-here"
OPENAI_ASSISTANT_ID="your-id-here"
```

Then run:
```bash
npm run dev
```

## Additional Resources

- [Netlify Environment Variables Docs](https://docs.netlify.com/environment-variables/overview/)
- [Turso Documentation](https://docs.turso.tech/)
- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
