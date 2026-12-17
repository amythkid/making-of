# The sealed room each capture runs in. The project being filmed can only see its own work folder.
FROM mcr.microsoft.com/playwright:v1.66.0-noble
RUN apt-get update && apt-get install -y --no-install-recommends git python3 ca-certificates curl ffmpeg && rm -rf /var/lib/apt/lists/* \
 && npm install -g pnpm@latest && npm cache clean --force
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY cli.mjs ./
COPY lib ./lib
COPY film ./film
COPY setups ./setups
COPY docker-entrypoint.sh /usr/local/bin/making-of
RUN mkdir -p /app/work /app/out /home/pwuser/.cache /home/pwuser/repo && chown -R pwuser:pwuser /app/work /app/out /home/pwuser && chmod -R a+rwX /app/work /app/out /home/pwuser
ENV HOME=/home/pwuser CI=1 NEXT_TELEMETRY_DISABLED=1 MAKING_OF_SEALED=1
# docker run ... <repo link>  → capture inside this container, render, write /app/out/<name>.mp4
ENTRYPOINT ["/usr/local/bin/making-of"]
