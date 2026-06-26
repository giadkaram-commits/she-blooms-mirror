#!/bin/bash
# Double-click in Finder to launch the SHE BLOOMS Bloom Mirror.
cd "$(dirname "$0")"
PORT=8000
echo "🌸 SHE BLOOMS · Bloom Mirror"
echo "Serving on http://localhost:$PORT  (press Ctrl+C to stop)"
( sleep 1; open -a "Google Chrome" "http://localhost:$PORT" 2>/dev/null || open "http://localhost:$PORT" ) &
python3 -m http.server $PORT
