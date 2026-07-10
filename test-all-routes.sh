#!/bin/bash
ROUTES=("/today" "/intelligence" "/calendar" "/operations" "/customers" "/catalog" "/settings")
for route in "${ROUTES[@]}"; do
  echo "Testing $route..."
  output=$(curl -s http://localhost:3000$route -H "Cookie: adoreu_mock_auth_id=dev-auth-001")
  if echo "$output" | grep -q "Something didn't go as planned"; then
    echo "❌ $route is BROKEN"
  else
    echo "✅ $route works"
  fi
done
