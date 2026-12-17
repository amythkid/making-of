# The sealed room each capture runs in. The project being filmed can only see its own work folder.
FROM mcr.microsoft.com/playwright:v1.66.0-noble
RUN apt-get update && apt-get install -y --no-install-recommends git python3 ca-certificates curl && rm -rf /var/lib/apt/lists/* \
 && npm install -g pnpm@latest && npm cache clean --force
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY cli.mjs ./
COPY lib ./lib
COPY film ./film
COPY setups ./setups
RUN mkdir -p /app/work /home/pwuser/.cache /home/pwuser/repo && chown -R pwuser:pwuser /app/work /home/pwuser
USER pwuser
ENV HOME=/home/pwuser CI=1 NEXT_TELEMETRY_DISABLED=1
ENTRYPOINT ["node", "/app/cli.mjs"]
