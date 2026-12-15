# The public website (Next.js standalone server). Built by docker-compose.yml with network: host, so the build
# can pull the latest admin content from the API at 127.0.0.1:4000 (scripts/pull-content.mjs runs as prebuild).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG CMS_URL
ARG CMS_PUBLIC_URL
# Google Analytics 4 measurement ID (G-XXXXXXXXXX); baked into the pages at build time
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_META_PIXEL_ID
# CMS_STRICT: the build fails (site keeps its previous version) if the admin content can't be pulled
ENV CMS_STRICT=1 CMS_URL=$CMS_URL CMS_PUBLIC_URL=$CMS_PUBLIC_URL NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID NEXT_PUBLIC_META_PIXEL_ID=$NEXT_PUBLIC_META_PIXEL_ID NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# next/image keeps optimised images in .next/cache; the app runs as "node", so that folder must be theirs
RUN mkdir -p .next/cache && chown -R node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]
