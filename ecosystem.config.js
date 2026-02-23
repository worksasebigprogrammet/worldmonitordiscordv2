// ecosystem.config.js — Configuration PM2 pour WorldMonitor v3
// Hébergement Pterodactyl, Node.js 22, 6 Go RAM

module.exports = {
  apps: [
    {
      name: 'worldmonitor',
      script: 'index.js',
      interpreter: 'node',
      interpreter_args: '--max-old-space-size=4096',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '5G',
      restart_delay: 5000,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
      },
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      log_file: './logs/pm2-combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
