# Use the official Node.js 18 image as the base image
FROM node:18
# Install Samba client and LDAP utilities 

ENV DEBIAN_FRONTEND=noninteractive

# Install dependencies
RUN apt-get update && apt-get install -y \
  smbclient \
  chromium \
  ldap-utils \
  libatk1.0-0 \
  libatk-bridge2.0-0 \
  libcups2 \
  libxkbcommon0 \
  libnss3 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxrandr2 \
  libgbm1 \
  libpango-1.0-0 \
  libasound2 \
  libxshmfence1 \
  libnspr4 \
  libatspi2.0-0 \
  libgtk-3-0 \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

# Create a directory for the application
WORKDIR /usr/src/app

# Copy the package.json and package-lock.json files
COPY package*.json ./

# Install the dependencies
RUN npm install --legacy-peer-deps --force

# Copy the rest of the application code
COPY . .

# Build the NestJS application
RUN npm run build

# Expose the application port
EXPOSE 8080
ENV NODE_OPTIONS="--max-old-space-size=4096"
# Define the command to run the application
CMD ["npm", "run", "start"]
