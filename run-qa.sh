#!/usr/bin/env bash
set -uo pipefail

ROOT="$(pwd)"
FAILED=0
SKIPPED=0

run_check() {
  local label="$1"
  shift
  echo -e "\n========== $label =========="
  if "$@"; then
    echo "PASS: $label"
  else
    echo "FAIL: $label"
    FAILED=$((FAILED + 1))
  fi
}

run_package_checks() {
  local dir="$1"
  local label="$2"

  [ -f "$dir/package.json" ] || return 0
  echo -e "\n\n########## $label ##########"
  cd "$dir" || return 1

  local manager="pnpm"
  command -v pnpm >/dev/null 2>&1 || manager="npm"

  node -e "const s=require('./package.json').scripts||{}; console.log('Available scripts:',s)"

  for task in lint typecheck check test build; do
    if node -e "process.exit(require('./package.json').scripts?.['$task'] ? 0 : 1)"; then
      run_check "$label $task" "$manager" run "$task"
    else
      echo "SKIP: $task script not defined"
      SKIPPED=$((SKIPPED + 1))
    fi
  done

  cd "$ROOT" || exit 1
}

echo "========== SWEETY FINAL QA =========="
echo "Project: $ROOT"
echo "Date: $(date)"

run_check "Frontend dependency installation" test -d node_modules
run_package_checks "$ROOT" "FRONTEND"
run_package_checks "$ROOT/server" "BACKEND"

cd "$ROOT" || exit 1

echo -e "\n========== AUTH FLOW STRUCTURE =========="
for file in \
  src/pages/AuthFlow/VerifyEmail.jsx \
  src/pages/AuthFlow/ForgotPassword.jsx \
  src/pages/AuthFlow/ResetPassword.jsx \
  src/services/authService.js \
  src/context/AppContext.jsx \
  server/src/services/email.service.js \
  server/src/controllers/auth.controller.js \
  server/src/routes/auth.routes.js \
  server/src/db/schema.sql
do
  if [ -f "$file" ]; then
    echo "PASS: $file"
  else
    echo "FAIL: Missing $file"
    FAILED=$((FAILED + 1))
  fi
done

echo -e "\n========== ROUTE CHECK =========="
for route in verify-email forgot-password reset-password; do
  if grep -q "$route" src/App.jsx; then
    echo "PASS: /$route"
  else
    echo "FAIL: /$route route missing"
    FAILED=$((FAILED + 1))
  fi
done

echo -e "\n========== SECURITY AUDIT =========="
if command -v pnpm >/dev/null 2>&1; then
  pnpm audit --audit-level high || {
    echo "WARNING: Frontend dependency audit reported issues."
    FAILED=$((FAILED + 1))
  }
else
  echo "SKIP: pnpm unavailable"
  SKIPPED=$((SKIPPED + 1))
fi

if [ -d server/node_modules ]; then
  cd server
  if command -v pnpm >/dev/null 2>&1; then
    pnpm audit --audit-level high || {
      echo "WARNING: Backend dependency audit reported issues."
      FAILED=$((FAILED + 1))
    }
  fi
  cd "$ROOT"
fi

echo -e "\n========== FINAL RESULT =========="
echo "Failed checks: $FAILED"
echo "Skipped checks: $SKIPPED"

if [ "$FAILED" -eq 0 ]; then
  echo "RESULT: AUTOMATED QA PASSED"
else
  echo "RESULT: ISSUES FOUND — review failures above"
  exit 1
fi
