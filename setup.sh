#!/bin/bash

# Setup script for LockFare development environment

echo "Setting up LockFare development environment..."

# Update package list
sudo apt update

# Install Node.js and npm
sudo apt install -y nodejs npm

# Install project dependencies
npm install

echo "Setup complete! Run 'npm test' to execute tests."