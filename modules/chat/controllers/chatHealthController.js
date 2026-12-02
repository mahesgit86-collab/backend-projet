const { mainDb, msgDb } = require("../../../config/db");
const { pubClient, subClient } = require("../../../config/redis");


// Return module health including MongoDB and Redis connection readiness.

function getChatHealth(req, res) {
  const ready =
    mainDb.readyState === 1 &&
    msgDb.readyState === 1 &&
    pubClient.isReady &&
    subClient.isReady;

  res.status(ready ? 200 : 503).json({
    status: ready ? "ok" : "degraded",
    module: "chat",
    databases: {
      mainDb: mainDb.readyState === 1,
      msgDb: msgDb.readyState === 1,
    },
    redis: {
      pubClient: pubClient.isReady,
      subClient: subClient.isReady,
    },
  });
}

module.exports = { getChatHealth };

