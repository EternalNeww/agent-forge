#!/bin/bash
# AgenticsFoundry — Déploiement simple pour VPS Hostinger
# À lancer après : ssh tradylist
# Puis : sudo -i (si besoin de root pour Nginx)

set -e

APP_DIR="${APP_DIR:-/var/www/agenticsfoundry}"
PORT="${PORT:-3020}"
export PORT

echo "=== Préparation du dossier ==="
if ! mkdir -p "$APP_DIR" 2>/dev/null; then
  echo "SUDO: sudo mkdir -p $APP_DIR && sudo chown \"\$USER:\$USER\" $APP_DIR"
  echo "Relancez ce script ensuite."
  exit 0
fi
cd "$APP_DIR"

if [ -d ".git" ]; then
  echo "=== Mise à jour du repo ==="
  git pull
else
  echo "=== Clonage du repo ==="
  git clone https://github.com/EternalNeww/agentics-foundry.git .
fi

echo "=== Vérification de Node.js ==="
if ! command -v node &> /dev/null; then
  echo "Node.js non trouvé. Installation..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo bash -
  sudo apt install -y nodejs
fi

echo "=== Installation des dépendances ==="
npm install

if [ ! -f .env ]; then
  echo "=== Pas de .env ==="
  echo "L'app démarre avec le catalogue mock."
  echo "Pour PostgreSQL et GitHub : remplir .env.production.local (DATABASE_URL, AUTH_*), puis npm run db:migrate && npm run db:seed."
fi

echo "=== Build ==="
npm run build

echo "=== Installation de PM2 si besoin ==="
if ! command -v pm2 &> /dev/null; then
  sudo npm install -g pm2
fi

echo "=== Démarrage avec PM2 (port $PORT) ==="
pm2 delete agent-forge 2>/dev/null || true
pm2 delete agenticsfoundry 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save

echo ""
echo "=== Terminé ==="
echo "L'app écoute sur le port $PORT (pm2 : agenticsfoundry)."
echo "Pour voir les logs : pm2 logs agenticsfoundry"
echo "Pour Nginx (sudo, un fichier par domaine) :"
echo "  sudo bash scripts/setup-domain.sh VOTRE_DOMAINE vous@exemple.com"
echo "  sudo nginx -t && sudo systemctl reload nginx"
