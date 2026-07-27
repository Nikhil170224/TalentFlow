# Build stage
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies using legacy peer deps to resolve React 19 / Lucide conflicts
RUN npm install --legacy-peer-deps

# Copy project files
COPY . .

# Expose Vite dev server port
EXPOSE 5173

# Run Vite dev server in host mode to allow container networking
CMD ["npm", "run", "dev"]
