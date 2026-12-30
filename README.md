# Cake SMP
This is a separate deployable copy. It does not change the existing ChatGPT Site. Use a private GitHub repository to keep source and media private. The Worker can be public even when the repository is private. Decide who should have access before deploying. Only visitors to this deployment share its database.

## Setup
1. Extract the ZIP and put its contents at the repository root, including .github/workflows/deploy.yml. GitHub Desktop can commit the full folder on Windows.
2. In Cloudflare, create a D1 database named cake-smp-ideas. Replace REPLACE_WITH_D1_DATABASE_ID in wrangler.json with its database ID and commit the file. Choose an unused Worker name if cake-smp is already in use in your account.
3. In the GitHub repository under Settings → Secrets and variables → Actions, create CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN. Scope the token to your Cloudflare account with Workers Scripts Edit and D1 Edit. Never commit your token.
4. Open Actions → Deploy Cake SMP → Run workflow on your trusted main branch. The workflow tests the board, applies migrations and deploys a Worker with the site assets. Open the Worker URL from the log and visit /wiki.html#suggestions.
5. Check posting from one browser and refresh in another. Posts are anonymous, immediately visible and stored in D1. No login, moderation queue or automatic content filter is included. Before broad sharing, configure rate limits for POST /api/suggestions. To moderate, review the suggestions table in Cloudflare D1 and remove unwanted rows by ID.

## Local development
Use Node 24 and run npm install, npm test and npm run dev. The development database is separate. To deploy from your own machine after configuring D1, run npx wrangler login and npm run deploy. GitHub Pages alone cannot run the suggestions API.

## Server connection
- Java and Bedrock address: playcakesmp.net
- Bedrock port: 25140
