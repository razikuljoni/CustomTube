#!/bin/bash
cd /home/z/my-project
while true; do
  if ! ss -tlnp | grep -q ':3000 '; then
    echo "[$(date '+%H:%M:%S')] Restarting Next.js..." >> watchdog.log
    NODE_OPTIONS='--max-old-space-size=2048' npx next start -p 3000 >> dev.log 2>&1 &
    sleep 5
  fi
  sleep 1
done
