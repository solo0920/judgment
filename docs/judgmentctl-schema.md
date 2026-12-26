# judgmentctl control contract (schema 1.0)

`scripts/judgmentctl.py` is the only lifecycle controller for the local web
service. The menu bar app, the power agent, and the CLI all call this script.

## Commands

```bash
./judgmentctl status --json
./judgmentctl start                 # web service (default)
./judgmentctl start web
./judgmentctl start stack           # Docker/PostgreSQL/Qdrant/reranker + web
./judgmentctl stop                  # web service (default)
./judgmentctl stop web
./judgmentctl stop stack            # full stack shutdown
./judgmentctl restart web
./judgmentctl login web on        # start the web service at login
./judgmentctl login web off       # keep it stopped at login
./judgmentctl logs --service web --tail 100
./judgmentctl diagnostics --json
```

`start stack` / `stop stack` call the existing `up.sh` / `down.sh`. All other
web lifecycle actions use `launchctl` when `com.judgment.web.plist` exists and
fall back to the legacy scripts only when the LaunchAgent is not installed.

## Status JSON — `schema_version: "1.0"`

```json
{
  "schema_version": "1.0",
  "overall": "ok",
  "checked_at": "2026-12-11T13:59:36+00:00",
  "web": {
    "installed": true,
    "loaded": true,
    "state": "running",
    "phase": "healthy",
    "mode": "launchd",
    "port": 9200,
    "pid": 1234,
    "uptime": "00:42",
    "uptime_seconds": 42,
    "healthy": true,
    "health_detail": "coverage_warmed",
    "login_enabled": true,
    "last_exit_code": null,
    "runs": 1
  },
  "docker": {"status": "running", "healthy": true},
  "postgres": {"status": "healthy", "healthy": true, "port": 5432},
  "qdrant": {"status": "running", "healthy": true, "port": 6333},
  "reranker": {
    "status": "ok",
    "healthy": true,
    "detail": "primary",
    "port": 11435
  },
  "power_agent": {
    "status": "running",
    "running": true,
    "healthy": true,
    "pid": 5678,
    "port": 9201,
    "state": "running"
  },
  "log_file": "/path/to/.run/web.log",
  "last_error": null
}
```

`overall` is one of `ok`, `starting`, `degraded`, `down`.

`web.phase` is one of `healthy`, `starting`, `unhealthy`, `stopped`. A
launchd-managed process that is still within its 5-minute startup window and
has not passed `/api/health` is reported as `starting`, not healthy/running.

## Diagnostics JSON — `schema_version: "1.0"`

`diagnostics` contains the status object plus:

- `system`: macOS version, architecture, Python version.
- `paths`: repo, web log, power log, menu bar log, plist paths.
- `environment`: web service installed flag and local ports. No environment
  variable values are included.
- `launchd`: parsed `launchctl print` fields only (state, pid, last exit code,
  runs).
- `versions`: `uv`, `docker`, and `swiftc` version lines.

The following patterns are redacted before output:

- `token=`, `password=`, `secret=`, `api_key=` values.
- `postgresql://...` database URLs.
- `X-Judgment-Admin-Token` / `Authorization` header values.

The diagnostics command never reads or prints `.env` values.

## Exit codes

- `0`: status collected, or action completed/healthy.
- `1`: action failed or timed out.
- `2`: invalid command/argument.

## Ownership

- `com.judgment.web` (LaunchAgent, `KeepAlive=true`) owns the web process.
- `com.judgment.menubar` only reads status and invokes `judgmentctl`; it does
  not supervise the web process.
- `power_agent` delegates `start`/`stop` to `judgmentctl`; it does not spawn or
  kill the web process directly.
- `down.sh` boots out the web service before stopping dependencies.
