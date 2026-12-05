#!/bin/bash
# Agent-Forge — Déploiement simple pour VPS Hostinger
# À lancer après : ssh tradylist
# Puis : sudo -i (si besoin de root pour Nginx)

set -e

APP_DIR="/home/admin13/agent-forge"
PORT=3000

echo "=== Préparation du dossier ==="
mkdir -p "$APP_DIR"
cd "$APP_DIR"

if [ -d ".git" ]; then
  echo "=== Mise à jour du repo ==="
  git pull
else
  echo "=== Clonage du repo ==="
  git clone https://github.com/EternalNeww/agent-forge.git .
fi

echo "=== Vérification de Node.js ==="
if ! command -v node &> /dev/null; then
  echo "Node.js non trouvé. Installation..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
  sudo apt install -y nodejs
fi

echo "=== Installation des dépendances ==="
npm install

echo "=== Build ==="
npm run build

echo "=== Installation de PM2 si besoin ==="
if ! command -v pm2 &> /dev/null; then
  sudo npm install -g pm2
fi

echo "=== Démarrage avec PM2 ==="
pm2 delete agent-forge 2>/dev/null || true
pm2 start npm --name "agent-forge" -- start
pm2 save

echo ""
echo "=== Terminé ==="
echo "L'app tourne sur le port $PORT"
echo "Pour voir les logs : pm2 logs agent-forge"
echo "Pour Nginx (en root) :"
echo "  sudo nano /etc/nginx/sites-available/agent-forge"
echo "  (proxy_pass http://127.0.0.1:$PORT;)"
echo "  sudo ln -s /etc/nginx/sites-available/agent-forge /etc/nginx/sites-enabled/"
echo "  sudo nginx -t && sudo systemctl reload nginx"
