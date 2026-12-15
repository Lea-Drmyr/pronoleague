# ADR 0001 — Choix de la stack technique

## Contexte
PronoLeague est une application de pronostics sportifs entre amis nécessitant une API REST, une gestion fiable des dates en UTC, des contraintes d'intégrité en base de données (unicité d'un pronostic par joueur/match, unicité des codes d'invitation) et des tests automatisés. L'équipe maîtrise déjà JavaScript/TypeScript et le SQL.

## Décision
- **Langage :** TypeScript (Node.js)
- **Framework d'API :** Express
- **Base de données :** PostgreSQL
- **Framework de test :** Vitest (+ Supertest)
- **Linter / Formateur :** ESLint + Prettier

## Raisons et alternatives écartées
TypeScript sécurise les types dès la compilation et reste proche de ce que l'équipe maîtrise déjà.
Express est léger et rapide à mettre en place pour démarrer une API simple sur un module court.
PostgreSQL garantit nativement les contraintes d'unicité, les clés étrangères et les dates en UTC (`TIMESTAMPTZ`).
Vitest offre une exécution rapide et une configuration minimale avec TypeScript, contrairement à Jest plus lourd à configurer.
Alternatives écartées : Java/Spring Boot (trop verbeux pour le temps imparti) et MongoDB (moins adapté aux contraintes relationnelles strictes).