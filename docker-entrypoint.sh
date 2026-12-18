#!/bin/sh
# Starts as root only to make the output folders writable (Docker creates missing ones as root),
# then drops to an unprivileged user with no capabilities before any project code runs.
set -e
if [ "$(id -u)" = 0 ]; then
  for d in /app/out /app/work/*; do [ -d "$d" ] && [ "$(stat -c %u "$d")" = 0 ] && chown pwuser:pwuser "$d"; done
  # Also empty the bounding set when allowed (needs CAP_SETPCAP); without it the switch to a normal user already leaves no capabilities.
  bs=""; setpriv --bounding-set=-all true 2>/dev/null && bs="--bounding-set=-all"
  exec setpriv --reuid=pwuser --regid=pwuser --init-groups --inh-caps=-all $bs node /app/cli.mjs "$@"
fi
exec node /app/cli.mjs "$@"
