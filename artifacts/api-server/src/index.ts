import app from "./app";
import { keepLookupWarm } from "./lib/company-research/providers";
import { logger } from "./lib/logger";
import { runMigrations } from "./lib/runMigrations";
import { seedPresentations } from "./lib/seedPresentations";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  keepLookupWarm();

  void (async () => {
    await runMigrations();
    await seedPresentations();
  })();
});
