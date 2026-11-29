---
description: Start the SlopLang web playground on a port (default 8080) unless a Sloperator server is already running
---

Start the SlopLang web playground, reusing an existing server when one is
already up.

Port: `$ARGUMENTS` (if empty, use `8080`).

Listening sockets on this machine right now:

!`lsof -nP -iTCP -sTCP:LISTEN`

1. Decide whether a Sloperator playground server is already running:
   - Look through the listening sockets above for a process whose command is
     `playground/server.py` (or `uv run playground/server.py`). Use
     `lsof -nP -iTCP:<port> -sTCP:LISTEN` and `ps -o pid,command -p <pid>` to
     confirm the process and the port it holds.
   - If a Sloperator server is already listening, do not start another one.
     Report its URL (`http://localhost:<port>`) and stop.
   - If the requested port is taken by some other program, stop and report the
     conflict instead of killing it or picking a different port.
2. Otherwise start the server in the background on the requested port:

   ```bash
   uv run playground/server.py <port>
   ```

   Run it with the background option so it keeps running after the command
   finishes. Pass the port as a plain argument; do not wrap the command in
   `sh -c` or interpolate anything else into it.
3. Confirm it came up: check that the port is now listening and that
   `curl -s -o /dev/null -w '%{http_code}' http://localhost:<port>/` returns
   `200`. If it fails, show the server's output and report the error.
4. Report the URL, the port, and the PID of the server you started (or the one
   you found already running).
