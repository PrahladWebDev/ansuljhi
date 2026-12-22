module.exports = {
  apps: [{
    name: "ansuljhi",
    cwd: "/var/www/projects/ansuljhi",
    script: "node_modules/next/dist/bin/next",
    args: "start -p 3060 -H 127.0.0.1",
    instances: 1, // the rate limiter lives in memory, so keep one process
    max_memory_restart: "500M",
    env: { NODE_ENV: "production" },
  }],
};
