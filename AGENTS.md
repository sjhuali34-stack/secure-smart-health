# Architecture
- Research AI uses server-recomputed synthetic research aggregates, never client-supplied records, to keep answers scoped to the same filters without exposing identifiers.
- Research AI streams through a same-origin server route; its public demo dataset is not production researcher authorization.
- Persist terminal AI access blocks in server-only Cloud state to prevent retries across reloads.
- Keep census denominators and rate formulas in a shared browser-safe module so ministry, research and AI aggregates agree.
- Facility administration uses an isolated, versioned local draft store with explicit save failures; it must not imply institutional synchronization or official document approval.
- Print facility documents through the scoped document preview and preserve the nonofficial notice; logos are not approval credentials.- Demo facility seeds live in src/lib/babylon-facilities.ts and merge by stable id without overwriting local facilities; allocation conserves source totals.
