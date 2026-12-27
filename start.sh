#!/bin/sh
cd "$(dirname "$0")"
echo "DevX AutoPost v1.2.0 by Dev X Sabbir"
echo "Opening http://localhost:4173"
(sleep 2; xdg-open http://localhost:4173 2>/dev/null || open http://localhost:4173 2>/dev/null) &
exec node server.js
