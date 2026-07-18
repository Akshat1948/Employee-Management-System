#!/bin/bash

# Get script directory
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "=== Stopping SAIL Asset Management Dashboard ==="

# 1. Stop backend if PID file exists
if [ -f "$DIR/.backend.pid" ]; then
    PID=$(cat "$DIR/.backend.pid")
    if ps -p $PID > /dev/null; then
        echo "Stopping backend service (PID: $PID)..."
        kill $PID 2>/dev/null
    fi
    rm "$DIR/.backend.pid"
fi

# 2. Stop frontend if PID file exists
if [ -f "$DIR/.frontend.pid" ]; then
    PID=$(cat "$DIR/.frontend.pid")
    if ps -p $PID > /dev/null; then
        echo "Stopping frontend service (PID: $PID)..."
        # Terminate any child processes of the npm run script (like vite itself)
        pkill -P $PID 2>/dev/null
        kill $PID 2>/dev/null
    fi
    rm "$DIR/.frontend.pid"
fi

# 3. Clean up ports 8000 (Backend) and 5173 (Frontend) to ensure no zombie processes remain
echo "Cleaning up network ports 8000 and 5173..."
PORT_8000_PID=$(lsof -t -i:8000)
if [ ! -z "$PORT_8000_PID" ]; then
    echo "Terminating leftover process on port 8000..."
    kill -9 $PORT_8000_PID 2>/dev/null
fi

PORT_5173_PID=$(lsof -t -i:5173)
if [ ! -z "$PORT_5173_PID" ]; then
    echo "Terminating leftover process on port 5173..."
    kill -9 $PORT_5173_PID 2>/dev/null
fi

echo "=== All Dashboard Services Stopped Successfully ==="
