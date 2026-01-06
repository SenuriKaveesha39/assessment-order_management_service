FROM node:18-slim

WORKDIR /app

# Copy dependency definitions
COPY package.json package-lock.json* ./

# Install dependencies
# Using npm install because package-lock.json is not present
# Install dependencies with verbose logging to debug hangs
RUN npm config set registry https://registry.npmjs.org/
RUN npm install --verbose

# Copy source code
COPY . .

# Build step (optional for dev, but ensures everything is correct)
# RUN npm run build

# Expose port
EXPOSE 3000

# Start dev server
CMD ["npm", "run", "dev"]
