#!/bin/bash

# This script installs Node.js and npm on macOS using Homebrew

# Check if Homebrew is installed
if ! command -v brew &> /dev/null; then
    echo "Homebrew is not installed. Installing Homebrew..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
else
    echo "Homebrew is already installed."
fi

# Update Homebrew
echo "Updating Homebrew..."
brew update

# Install Node.js
echo "Installing Node.js..."
brew install node

# Verify installation
echo "Node.js version:"
node --version
echo "npm version:"
npm --version

echo "Installation complete!"
echo "You can now run the frontend with:"
echo "cd \"/Users/hanvith/adavance tic tac toe /TicTacToeGame/frontend\""
echo "npm install"
echo "npm start"