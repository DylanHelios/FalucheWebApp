FROM oven/bun:1.3.14

WORKDIR /app/web

# Install deps
COPY web/package.json web/bun.lock ./
RUN bun install --frozen-lockfile

# Load the checked-in catalogues and illustrations into the frontend build context.
COPY web/ ./
COPY Database/seed/ /app/Database/seed/
COPY Database/images/ /app/Database/images/

EXPOSE 3000

# Docker needs a bind on its internal network; Compose limits the published host port
# to 127.0.0.1. Host-side Bun dev and preview use the loopback Vite defaults.
CMD ["sh", "-c", "if [ ! -d node_modules ] || [ -z \"$(ls -A node_modules)\" ]; then bun install --frozen-lockfile; fi && bun run --bun dev --host 0.0.0.0 --port 3000"]
