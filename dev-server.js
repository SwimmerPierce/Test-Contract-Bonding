/**
 * File: dev-server.js
 * Description: Local Node.js development server wrapper that delegates to the hardened
 *              production server in server.js, defaulting to port 3000 for local work.
 * Dependencies: ./server
 * Role: Local development entrypoint and shared server factory for test-suite.js.
 */

"use strict";

const { createServer } = require("./server");

const PORT = Number(process.env.PORT || 3000);

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, () => {
    console.log(`Local dev server listening on http://localhost:${PORT}`);
  });
}

module.exports = { createServer };
