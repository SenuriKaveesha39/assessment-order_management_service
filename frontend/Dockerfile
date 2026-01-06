FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install

# Copy source
COPY . .

# Build (optional for dev, but good for verifying)
# RUN npm run build

# Expose port
EXPOSE 3000

# Start dev server
CMD ["npm", "run", "dev"]
