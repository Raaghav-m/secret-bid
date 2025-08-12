// This file is part of secret-bid auction contract.
// Following the pattern from midnightntwrk/example-counter
import pino from 'pino';
import * as fs from 'node:fs';
export const createLogger = async (logDir) => {
    // Ensure log directory exists
    const logDirPath = logDir.split('/').slice(0, -1).join('/');
    if (logDirPath) {
        await fs.promises.mkdir(logDirPath, { recursive: true });
    }
    return pino({
        level: 'info',
        transport: {
            target: 'pino/file',
            options: {
                destination: logDir,
            },
        },
    });
};
//# sourceMappingURL=logger-utils.js.map