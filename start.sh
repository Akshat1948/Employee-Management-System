#!/bin/bash

# Get script directory
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "=== Starting SAIL Asset Management Dashboard ==="

# 1. Activate backend virtual environment
if [ -f "$DIR/venv/bin/activate" ]; then
    echo "Activating virtual environment..."
    source "$DIR/venv/bin/activate"
else
    echo "Virtual environment not found at $DIR/venv. Creating it..."
    python3 -m venv "$DIR/venv"
    source "$DIR/venv/bin/activate"
fi

# 2. Install Python dependencies if needed
echo "Checking/Installing backend dependencies..."
pip install -r "$DIR/backend/requirements.txt"

# Clear old logs
> "$DIR/backend.log"
> "$DIR/frontend.log"

# 3. Start FastAPI backend in the background
echo "Starting backend server on port 8000..."
cd "$DIR/backend"
python3 -c "import sys; sys.path.append('.'); import uvicorn; uvicorn.run('main:app', host='127.0.0.1', port=8000)" > "$DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > "$DIR/.backend.pid"

# 4. Wait until the backend is ready
echo "Waiting for FastAPI backend to be ready..."
for i in {1..30}; do
    # Try connecting to the login endpoint or documentation endpoint
    if curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8000/docs | grep -E "200|404|405|401" > /dev/null; then
        echo "Backend is ready!"
        break
    fi
    sleep 1
done

# 5. Start React frontend in the background
echo "Starting Vite frontend server on port 5173..."
cd "$DIR/frontend"
npm run dev > "$DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > "$DIR/.frontend.pid"

# Wait a brief moment for Vite to start up
sleep 2

# 6. Automatically open http://localhost:5173 in the default browser
echo "Opening http://localhost:5173 in default browser..."
open http://localhost:5173

# 7. Display both backend and frontend logs in separate terminal windows on macOS
echo "Opening log streams in separate Terminal windows..."
osascript -e "tell application \"Terminal\" to do script \"echo '=== SAIL BACKEND LOGS ==='; tail -f '$DIR/backend.log'\""
osascript -e "tell application \"Terminal\" to do script \"echo '=== SAIL FRONTEND LOGS ==='; tail -f '$DIR/frontend.log'\""

echo "=== Startup Complete ==="
echo "To stop the backend and frontend at any time, run: ./stop.sh"
