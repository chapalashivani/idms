# Use the official Node.js 14 image as the base image
FROM node:18

# Install Samba client
RUN apt update && apt install -y smbclient && rm -rf /var/lib/apt/lists/*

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

# Define the command to run the application
CMD ["npm", "run", "start"]
