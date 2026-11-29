const { createClient } = require("redis");

if (!process.env.REDIS_URL) {
  throw new Error("Missing REDIS_URL in environment variables");
}

const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

pubClient.on("error", (error) => {
  console.error("Redis pubClient error:", error.message);
});

subClient.on("error", (error) => {
  console.error("Redis subClient error:", error.message);
});


//Connect the two persistent Redis TCP clients (pubClient + subClient) per server instance.

async function connectRedis() {
  try {
    await Promise.all([
      pubClient.isOpen ? Promise.resolve() : pubClient.connect(),
      subClient.isOpen ? Promise.resolve() : subClient.connect(),
    ]);
    console.log("Redis connected: pubClient & subClient are ready");
  } catch (error) {
    console.error("Redis connection error:", error.message);
    process.exit(1);
  }
}


// Gracefully close both Redis TCP clients

async function closeRedis() {
  await Promise.all([
    pubClient.isOpen ? pubClient.quit() : Promise.resolve(),
    subClient.isOpen ? subClient.quit() : Promise.resolve(),
  ]);
}

module.exports = { pubClient, subClient, connectRedis, closeRedis };
