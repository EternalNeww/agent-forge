/**
 * PM2 — VPS Hostinger.
 * `next start` lit PORT. Défaut 3020 si la variable n'est pas déjà définie.
 */
const port = process.env.PORT || "3020";

module.exports = {
  apps: [
    {
      name: "agenticsfoundry",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: String(port),
      },
    },
  ],
};
