FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Next.js writes the API's address into the build.
ARG API_URL
ENV STANDALONE=1 NEXT_TELEMETRY_DISABLED=1
RUN test -n "$API_URL" && API_URL="$API_URL" npm run build

FROM node:24-alpine
WORKDIR /app
ARG API_URL
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 API_URL=$API_URL
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
USER node
HEALTHCHECK --interval=10s --timeout=5s --start-period=20s CMD wget -q -O /dev/null http://127.0.0.1:3000/login
CMD ["node", "server.js"]
