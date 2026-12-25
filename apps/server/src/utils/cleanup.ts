import db from "../database.ts";

const STALE_WAITING_HOURS = 24; // lobby or solo room nobody finished
const STALE_ACTIVE_HOURS = 1; // a full game lasts only a few minutes

const expireStaleWaiting = db.prepare(
  "UPDATE rooms SET status = 'expired' WHERE status = 'waiting' AND created_at < datetime('now', ?)",
);

const expireStaleActive = db.prepare(
  "UPDATE rooms SET status = 'expired' WHERE status = 'active' AND started_at < datetime('now', ?)",
);

export async function runCleanup(): Promise<void> {
  try {
    const [waiting, active] = await db.batch([
      expireStaleWaiting.bind(`-${STALE_WAITING_HOURS} hours`),
      expireStaleActive.bind(`-${STALE_ACTIVE_HOURS} hours`),
    ]);

    console.log(
      `Cleanup: expired ${waiting.meta.changes} waiting + ${active.meta.changes} active`,
    );
  } catch (err) {
    console.error("Cleanup failed: ", err);
  }
}
