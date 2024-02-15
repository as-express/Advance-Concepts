#!/bin/bash

# Exit on error
set -e

DEFAULT_BRANCH="main"

# Function to log messages
log() {
  echo -e "\e[32m$1\e[0m"
}

# Check if GIT_BRANCH is set, use it; otherwise, use the default branch
if [ -n "$GIT_BRANCH" ]; then
  BRANCH="$GIT_BRANCH"
else
  BRANCH="$DEFAULT_BRANCH"
fi

# Pull the latest changes from the Git repository
log "Pulling the latest changes from the Git repository"
git stash --keep-index
git checkout -b dummy-branch || git checkout -f dummy-branch
git branch -D "$BRANCH"
git fetch
git checkout "$BRANCH"

# Download dependencies
log "Download dependencies"
npm ci

# Restart app
npm run build
log "Deployment successful"
