# 🚀 Pack Ultime de 20 Formations — Landing Page

Page de vente haute conversion, ultra-rapide et responsive (Mobile & PC), conçue pour commercialiser le **Pack Ultime de 20 Formations** avec paiement sécurisé sur **Chariow**.

## 📁 Architecture du projet

```text
pack/
├── index.html              # Fichier HTML principal (sémantique, sécurisé)
├── vercel.json             # Configuration Vercel & Headers de sécurité HTTP
├── .gitignore              # Fichiers exclus de Git
├── README.md               # Guide d'installation et de déploiement
└── assets/
    ├── css/
    │   └── style.css       # Design System (Syne & Plus Jakarta Sans)
    ├── js/
    │   └── main.js         # Protection contre le détournement & logique 24h
    └── images/
        └── pack-cover.jpg  # Visuel officiel 3D du pack
```

## 🔒 Sécurité intégrée (Anti-détournement)

1. **Scellement des URL d'achat (`Object.freeze`)** : Vos liens Chariow et WhatsApp sont protégés en mémoire contre toute tentative de substitution.
2. **Protection MutationObserver** : Tout script tiers ou injection malveillante qui tente de modifier les attributs `href` des boutons est intercepté et restauré immédiatement.
3. **Protection Tabnabbing (`rel="noopener noreferrer"`)** : Empêche la page de paiement ou un lien externe d'accéder au document parent.
4. **Headers HTTP (`vercel.json`)** :
   - `Content-Security-Policy (CSP)` : Bloque l'exécution de scripts tiers non autorisés.
   - `X-Frame-Options: DENY` : Protège contre le détournement de clic (Clickjacking / iframes).
   - `X-Content-Type-Options: nosniff` : Empêche le reniflage MIME.

---

## 🌐 Déploiement sur GitHub & Vercel

### Étape 1 : Publier sur GitHub
Dans votre terminal (à la racine du dossier `pack`) :
```bash
git init
git add .
git commit -m "feat: landing page pack 20 formations sécurisée"
git branch -M main
git remote add origin https://github.com/VOTRE_PSEUDO/pack-formations.git
git push -u origin main
```

### Étape 2 : Déployer sur Vercel
1. Rendez-vous sur [vercel.com](https://vercel.com) et connectez votre compte GitHub.
2. Cliquez sur **"Add New..."** > **"Project"**.
3. Importez votre dépôt GitHub `pack-formations`.
4. Laissez les réglages par défaut (projet statique) et cliquez sur **Deploy**.
5. Votre site est automatiquement sécurisé en HTTPS avec un CDN mondial et les en-têtes configurés dans `vercel.json`.
