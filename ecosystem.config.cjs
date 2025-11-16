module.exports = {
  apps: [
    {
      name: "log-bot",
      script: "node",
      args: "./dist/index.js",
      env: {
        NODE_ENV: "production"
      },
      time: true
    }
  ]
};
