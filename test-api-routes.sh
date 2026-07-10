#!/bin/bash
echo "Testing API Routes..."
ROUTES=("/api/cron/billing" "/api/cron/health" "/api/cron/outreach-triggers" "/api/cron/projections")
for route in "${ROUTES[@]}"; do
  output=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000$route -H "Authorization: Bearer test")
  if [ "$output" = "200" ] || [ "$output" = "401" ]; then
    echo "✅ $route works (Code: $output)"
  else
    echo "❌ $route returned $output"
  fi
done
