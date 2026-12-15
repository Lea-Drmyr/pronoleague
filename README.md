# PronoLeague

Application de ligue de pronostics sportifs entre amis : les joueurs pronostiquent les scores des matchs avant le coup d'envoi, les points sont calculés automatiquement et chaque ligue dispose de son propre classement.

## Stack technique
- **Langage :** TypeScript (Node.js)
- **Framework API :** Express
- **Base de données :** PostgreSQL
- **Tests :** Vitest (+ Supertest pour les routes HTTP)
- **Linter / Formateur :** ESLint + Prettier

## Outil d'IA utilisé
- **GitHub Copilot** (dans VS Code)

## Commandes

```bash
# Installer les dépendances
npm install

# Lancer l'API en développement
npm run dev

# Lancer les tests
npm test

# Lancer le linter
npm run lint
```

## Documentation
- Décision de stack : `docs/decisions/0001-stack.md`
- Spécification v0 (TD1) : `docs/specification-v0.md`
- Spécification v1 (TD2) : `docs/specification.md`
- Modèle de données : `docs/modele-donnees.md`
- Journal de prompts : `JOURNAL.md`