// This file is part of secret-bid auction contract.
// Following the pattern from midnightntwrk/example-counter
import { createLogger } from './logger-utils.js';
import { TestnetRemoteConfig } from './config.js';
import { run } from './cli.js';
const config = new TestnetRemoteConfig();
const logger = await createLogger(config.logDir);
await run(config, logger);
//# sourceMappingURL=index.js.map