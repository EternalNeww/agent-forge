#!/bin/bash
# One-shot rename of the VPS install.
# agent-forge -> agenticsfoundry (directory, pm2 process, git remote).
# Postgres role and database stay named agentforge.
# Safe to run again. Steps that need root are printed, not executed.

OLD_DIR="/var/www/agent-forge"
NEW_DIR="/var/www/agenticsfoundry"
OLD_PM2="agent-forge"
NEW_PM2="agenticsfoundry"
REPO="https://github.com/EternalNeww/agentics-foundry.git"
PORT="${PORT:-3020}"

sudo_step() {
  echo "SUDO: $*"
}

echo "=== Renommage VPS (idempotent) ==="

if ! command -v pm2 >/dev/null 2>&1; then
  echo "pm2 est introuvable dans ce PATH."
  sudo_step "installez pm2 pour l'utilisateur qui sert le site, puis relancez ce script."
else
  if pm2 describe "$OLD_PM2" >/dev/null 2>&1; then
    echo "Arrêt de pm2 $OLD_PM2"
    pm2 stop "$OLD_PM2" || echo "pm2 stop $OLD_PM2 a échoué, on continue."
    pm2 delete "$OLD_PM2" || echo "pm2 delete $OLD_PM2 a échoué, on continue."
  else
    echo "Aucun process pm2 nommé $OLD_PM2."
  fi
fi

if [ -d "$NEW_DIR" ] && [ -d "$OLD_DIR" ]; then
  echo "Les deux dossiers existent ($OLD_DIR et $NEW_DIR). Aucun déplacement."
  echo "Gardez $NEW_DIR s'il contient .env.production.local, puis retirez l'ancien à la main."
elif [ -d "$OLD_DIR" ]; then
  if mv "$OLD_DIR" "$NEW_DIR"; then
    echo "Dossier déplacé : $NEW_DIR"
  else
    sudo_step "mv $OLD_DIR $NEW_DIR"
    sudo_step "chown -R \"\$USER:\$USER\" $NEW_DIR"
    echo "Le dossier n'a pas bougé. Relancez ce script après le mv."
    exit 0
  fi
elif [ -d "$NEW_DIR" ]; then
  echo "Dossier déjà en place : $NEW_DIR"
else
  echo "Ni $OLD_DIR ni $NEW_DIR. Rien à déplacer."
  exit 0
fi

if [ -f "$NEW_DIR/.env.production.local" ]; then
  echo ".env.production.local est en place."
else
  echo "Attention : $NEW_DIR/.env.production.local est absent. Le fichier a dû rester dans l'ancien dossier."
fi

if [ -d "$NEW_DIR/.git" ]; then
  if git -C "$NEW_DIR" remote get-url origin >/dev/null 2>&1; then
    git -C "$NEW_DIR" remote set-url origin "$REPO" \
      && echo "Remote origin : $REPO" \
      || echo "Impossible de modifier le remote. Faites-le dans $NEW_DIR : git remote set-url origin $REPO"
  else
    git -C "$NEW_DIR" remote add origin "$REPO" \
      && echo "Remote origin ajouté : $REPO" \
      || echo "Impossible d'ajouter le remote origin."
  fi
else
  echo "Pas de dépôt git dans $NEW_DIR."
fi

if ! command -v pm2 >/dev/null 2>&1; then
  sudo_step "cd $NEW_DIR && PORT=$PORT pm2 start ecosystem.config.cjs && pm2 save"
else
  if [ ! -f "$NEW_DIR/ecosystem.config.cjs" ]; then
    echo "ecosystem.config.cjs introuvable dans $NEW_DIR. Faites git pull dans ce dossier, puis relancez."
  elif pm2 describe "$NEW_PM2" >/dev/null 2>&1; then
    echo "Redémarrage de pm2 $NEW_PM2"
    PORT="$PORT" pm2 restart "$NEW_PM2" --update-env || echo "pm2 restart a échoué."
  else
    echo "Démarrage de pm2 $NEW_PM2 sur le port $PORT"
    (cd "$NEW_DIR" && PORT="$PORT" pm2 start ecosystem.config.cjs) || echo "pm2 start a échoué."
  fi
  pm2 save || echo "pm2 save a échoué."
fi

echo ""
echo "=== Étapes root, à lancer seulement si elles ne sont pas déjà faites ==="
sudo_step "grep -R --line-number -e 'agent-forge' -e '/var/www/agent-forge' /etc/nginx/sites-available /etc/nginx/sites-enabled || true"
echo "Si cette recherche montre l'ancien chemin, remplacez-le dans ce fichier précis, puis rechargez :"
sudo_step "sed -i 's#/var/www/agent-forge#/var/www/agenticsfoundry#g' /etc/nginx/sites-available/LE_FICHIER"
sudo_step "nginx -t && systemctl reload nginx"
echo "Le proxy_pass reste http://127.0.0.1:${PORT}. Ajoutez proxy_set_header X-Forwarded-Host \$host; s'il manque (voir deploy/nginx.conf.template)."
echo "Pour relancer pm2 au boot :"
echo "  pm2 startup"
echo "  # copiez la commande sudo que pm2 affiche, exécutez-la, puis : pm2 save"
echo "=== Fin. Relancer ce script ne déplace plus rien et ne recrée pas un second process. ==="
