# PronoLeague — Spécification fonctionnelle BDD (v1)

**Périmètre :** 10 user stories, décisions H1–H10 et Q1–Q7 validées. Les horodatages sont des instants UTC. Les codes d'erreur ci-dessous sont des identifiants fonctionnels attendus.

## US-01 — S'inscrire et se connecter

**En tant que** visiteur, **je veux** créer un compte et me connecter **afin de** participer aux ligues de pronostics.

**Règles couvertes :** aucune règle R1–R8 directement.

1. **Étant donné** qu'aucun compte n'utilise `lea@example.test`, **quand** un visiteur s'inscrit avec cette adresse et un mot de passe valide `Prono2026!`, **alors** un compte est créé et il peut se connecter avec ces identifiants.
2. **Étant donné** qu'un compte existe pour `lea@example.test` avec le mot de passe `Prono2026!`, **quand** l'utilisateur se connecte avec ce mot de passe, **alors** la connexion est acceptée et son identité est reconnue.
3. **Étant donné** ce même compte, **quand** l'utilisateur tente de se connecter avec `Incorrect2026!`, **alors** la connexion est refusée avec `AUTH_INVALID_CREDENTIALS` et aucune session authentifiée n'est ouverte.

## US-02 — Créer une ligue

**En tant qu'** utilisateur connecté, **je veux** créer une ligue dotée d'un code d'invitation unique **afin de** réunir mes amis.

**Règles couvertes :** aucune règle R1–R8 directement.

1. **Étant donné** que Léa est connectée, **quand** elle crée la ligue `Les Bleus`, **alors** la ligue existe, Léa en devient membre et un code d'invitation non vide lui est attribué.
2. **Étant donné** que `Les Bleus` possède le code `BLEUS7` et qu'une autre ligue est créée, **quand** le système attribue le code de cette nouvelle ligue, **alors** ce code est différent de `BLEUS7` et de tous les codes déjà attribués.
3. **Étant donné** qu'un visiteur n'est pas connecté, **quand** il tente de créer `Les Bleus`, **alors** aucune ligue n'est créée et l'action est refusée avec `AUTH_REQUIRED`.

## US-03 — Rejoindre une ligue

**En tant qu'** utilisateur connecté, **je veux** rejoindre une ligue grâce à son code **afin de** participer avec ses membres.

**Règles couvertes :** aucune règle R1–R8 directement.

1. **Étant donné** que Léa est connectée, n'appartient pas à `Les Bleus` et que son code est `BLEUS7`, **quand** elle saisit `BLEUS7`, **alors** elle devient membre de `Les Bleus`.
2. **Étant donné** que Léa appartient déjà à `Les Bleus`, **quand** elle saisit `BLEUS7` une seconde fois, **alors** son appartenance n'est pas dupliquée et le système retourne `ALREADY_MEMBER`.
3. **Étant donné** qu'aucune ligue ne possède le code `INCONNU9`, **quand** Léa saisit `INCONNU9`, **alors** aucune adhésion n'est créée et le système retourne `INVITATION_CODE_INVALID`.
4. **Étant donné** que Léa appartient déjà à `Les Bleus` et qu'une autre ligue possède le code `AMIS42`, **quand** elle saisit `AMIS42`, **alors** elle devient membre des deux ligues sans quitter la première.

## US-04 — Consulter les matchs à venir

**En tant qu'** utilisateur, **je veux** voir les matchs à venir du catalogue global **afin de** choisir ceux sur lesquels pronostiquer.

**Règles couvertes :** aucune règle R1–R8 directement.

1. **Étant donné** que le catalogue contient `M01` (Montpellier–Nîmes, coup d'envoi `2026-12-20T20:00:00Z`) et `M02` (Lyon–Lille, coup d'envoi `2026-12-14T20:00:00Z`), **quand** Léa consulte les matchs à `2026-12-15T10:00:00Z`, **alors** `M01` apparaît avec ses équipes et son horaire UTC et `M02` n'apparaît pas parmi les matchs à venir.
2. **Étant donné** que Léa n'appartient à aucune ligue et que `M01` est à venir, **quand** elle consulte le catalogue, **alors** elle voit `M01` sans devoir rejoindre une ligue.
3. **Étant donné** que `M01` commence à `2026-12-20T20:00:00Z`, **quand** le catalogue des matchs à venir est consulté exactement à `2026-12-20T20:00:00Z`, **alors** `M01` n'y figure plus.

## US-05 — Saisir et modifier son pronostic

**En tant que** joueur connecté, **je veux** enregistrer puis modifier un score domicile–extérieur avant le coup d'envoi **afin de** participer au jeu.

**Règles couvertes : R4, R5.**

1. **Étant donné** que `M01` commence à `2026-12-20T20:00:00Z` et que Léa n'a pas encore pronostiqué, **quand** elle soumet `2–1` à `2026-12-20T19:59:59Z`, **alors** son unique pronostic pour `M01` est enregistré avec les scores domicile `2` et extérieur `1`.
2. **Étant donné** que Léa a pronostiqué `2–1` pour `M01`, **quand** elle le modifie en `1–1` à `2026-12-20T19:59:59Z`, **alors** `1–1` remplace `2–1` sans créer de deuxième pronostic, y compris si Léa appartient à deux ligues.
3. **Étant donné** que `M01` commence à `2026-12-20T20:00:00Z`, **quand** Léa soumet ou modifie un pronostic à `2026-12-20T20:00:00Z` ou `2026-12-20T20:00:01Z`, **alors** l'opération est refusée avec `PREDICTION_CLOSED` et le pronostic existant reste inchangé ; les instants sont comparés en UTC, indépendamment du fuseau affiché.
4. **Étant donné** que le coup d'envoi est fixé au `2026-12-05T20:00:00Z`, **quand** un joueur soumet un pronostic à `2026-12-05T21:00:00+01:00`, **alors** le serveur refuse l'enregistrement avec `PREDICTION_CLOSED`, car les deux horodatages correspondent au même instant UTC (**R4**).
5. **Étant donné** que `M01` est encore ouvert, **quand** Léa soumet `-1–2` ou `1,5–2`, **alors** le pronostic est refusé avec `INVALID_SCORE` et aucun score n'est enregistré, car chaque score doit être un entier supérieur ou égal à zéro.

## US-06 — Consulter les pronostics en respectant leur confidentialité

**En tant que** membre d'une ligue, **je veux** consulter les pronostics autorisés **afin de** suivre le jeu sans pouvoir copier ceux des autres avant le match.

**Règles couvertes : R7.**

1. **Étant donné** que `M01` commence à `2026-12-20T20:00:00Z`, que Léa a pronostiqué `2–1` et que Sami a pronostiqué `0–0`, **quand** Léa consulte les pronostics à `2026-12-20T19:59:59Z`, **alors** elle voit son propre `2–1` et la réponse API/serveur ne contient aucun score pronostiqué par les autres membres, même dans les champs non affichés par l'interface (**R7**).
2. **Étant donné** les mêmes pronostics, **quand** Léa consulte ceux des membres à `2026-12-20T20:00:00Z`, **alors** elle peut voir le `0–0` de Sami, le coup d'envoi étant atteint.
3. **Étant donné** que `M01` n'a pas commencé, **quand** Léa tente d'accéder directement au pronostic de Sami, **alors** le serveur renvoie une erreur HTTP `403 Forbidden` (`PREDICTION_HIDDEN`) sans divulguer le score (**R7**).

## US-07 — Saisir et corriger le résultat officiel

**En tant qu'** administrateur global, **je veux** enregistrer et corriger les résultats officiels **afin de** disposer de résultats fiables pour calculer les points.

**Règles couvertes :** R1–R3 indirectement, par déclenchement du calcul décrit dans US-08.

1. **Étant donné** que `M01` est terminé et n'a pas de résultat, **quand** l'administrateur global enregistre `2–1`, **alors** le résultat officiel domicile `2`, extérieur `1` est conservé et le calcul des points est déclenché.
2. **Étant donné** que le résultat officiel de `M01` est `2–1`, **quand** l'administrateur global le corrige en `1–1`, **alors** `1–1` devient le résultat officiel et les points et classements concernés sont recalculés automatiquement.
3. **Étant donné** que Léa est une joueuse sans droits d'administration globale, **quand** elle tente d'enregistrer `3–0` pour `M01`, **alors** le résultat reste inchangé et l'opération est refusée avec `ADMIN_REQUIRED`.
4. **Étant donné** que l'administrateur global saisit un résultat, **quand** il indique `-1–2`, **alors** l'enregistrement est refusé avec `INVALID_SCORE` et aucun recalcul n'est déclenché.

## US-08 — Calculer automatiquement les points

**En tant que** joueur, **je veux** que mes points soient attribués automatiquement à partir du résultat officiel **afin de** connaître ma performance.

**Règles couvertes : R1, R2, R3, R5.**

1. **Étant donné** que Léa a pronostiqué `2–1` pour `M01`, **quand** l'administrateur enregistre le résultat officiel `2–1`, **alors** Léa obtient exactement **3 points** pour `M01` et un score exact est comptabilisé (**R1**).
2. **Étant donné** que Léa a pronostiqué `0–0` pour `M01`, **quand** l'administrateur enregistre le résultat officiel `0–0`, **alors** Léa obtient exactement **3 points** et un score exact supplémentaire est comptabilisé (**R1**).
3. **Étant donné** que Sami a pronostiqué `3–0` et que Nora a pronostiqué `1–1` pour `M01`, **quand** le résultat officiel `2–1` est enregistré, **alors** Sami obtient exactement **1 point** (victoire à domicile correcte, score différent) et Nora **0 point** (nul pronostiqué, victoire réelle) (**R2, R3**).
4. **Étant donné** que Sami a pronostiqué `0–2` pour `M01`, **quand** l'administrateur enregistre le résultat officiel `1–3`, **alors** Sami obtient exactement **1 point**, car il a correctement pronostiqué la victoire à l'extérieur sans trouver le score exact (**R2**).
5. **Étant donné** que Léa appartient à `Les Bleus` et `Les Amis` et a un seul pronostic `2–1` sur `M01`, **quand** le résultat officiel est `2–1`, **alors** elle reçoit **3 points** pour ce match dans chacun des deux classements, sans double comptage dans une même ligue (**R5**).
6. **Étant donné** que Léa avait **3 points** pour son pronostic `2–1` sur `M01`, **quand** le résultat officiel est corrigé de `2–1` à `1–1`, **alors** ses points pour `M01` deviennent **0** et son compteur de scores exacts pour ce match passe de **1** à **0**, sans conserver les anciens points.

## US-09 — Consulter le classement de sa ligue

**En tant que** membre d'une ligue, **je veux** consulter son classement **afin de** connaître mon rang et celui des autres membres.

**Règles couvertes : R6, R8.**

1. **Étant donné** que Léa est membre de `Les Bleus` et que Sami et Nora y ont respectivement `7` et `4` points, **quand** Léa consulte le classement, **alors** elle voit les membres classés selon leur total de points, avec Sami devant Nora.
2. **Étant donné** qu'un utilisateur n'est pas authentifié, **quand** il tente de consulter le classement de `Les Bleus`, **alors** le serveur renvoie une erreur HTTP `401 Unauthorized` et aucune donnée du classement n'est divulguée (**R6**).
3. **Étant donné** que Léa n'est pas membre de `Les Amis`, **quand** elle tente d'en consulter le classement, **alors** aucune donnée de classement n'est divulguée et le système retourne `LEAGUE_MEMBERSHIP_REQUIRED` (**R6**).
4. **Étant donné** que Sami et Nora ont chacun **10 points**, mais respectivement **3** et **2** scores exacts, **quand** leur classement est calculé, **alors** Sami apparaît devant Nora (**R8**).
5. **Étant donné** que Sami et Nora ont chacun **10 points** et **3** scores exacts, **quand** leur classement est calculé, **alors** ils sont affichés ex æquo au même rang, sans départage supplémentaire.

## US-10 — Actualiser le classement après les résultats

**En tant que** membre d'une ligue, **je veux** voir un classement automatiquement actualisé après chaque résultat ou correction **afin de** disposer des totaux à jour.

**Règles couvertes : R1, R2, R3, R8.**

1. **Étant donné** que `M01` et `M02` sont deux matchs du catalogue global, que Léa a pronostiqué `2–1` et `0–0`, et que leurs résultats officiels sont `2–1` et `1–1`, **quand** le classement de `Les Bleus` est calculé, **alors** Léa totalise **4 points** (3 + 1) et **1 score exact**, même si les matchs n'ont pas été associés individuellement à la ligue.
2. **Étant donné** que Léa a **4 points** et **1 score exact** dans `Les Bleus` après `M01` et `M02`, **quand** l'administrateur corrige `M02` de `1–1` à `0–0`, **alors** son total devient automatiquement **6 points** (3 + 3) et **2 scores exacts**.
3. **Étant donné** qu'après ce recalcul Léa et Sami totalisent chacun **6 points**, avec respectivement **2** et **1** scores exacts, **quand** le classement est affiché, **alors** Léa est classée devant Sami ; si Sami atteint également **2** scores exacts avec **6 points**, ils sont ex æquo.

---

## Tableau de traçabilité des règles

| Règle | User Story(ies) qui la couvrent |
| :--- | :--- |
| R1 (Score exact = 3 pts) | US-08, US-10 |
| R2 (Bonne issue sans score exact = 1 pt) | US-08, US-10 |
| R3 (Mauvaise issue = 0 pt) | US-08, US-10 |
| R4 (Strictement avant coup d'envoi, UTC) | US-05 |
| R5 (Un seul pronostic par joueur et par match) | US-05, US-08 |
| R6 (Classement réservé aux membres) | US-09 |
| R7 (Pronostics des autres masqués avant coup d'envoi) | US-06 |
| R8 (Départage au nombre de scores exacts) | US-09, US-10 |

## Comparaison v0 (TD1) vs v1 (TD2)

| Critère | v0 (TD1) | v1 (TD2) |
| :--- | :--- | :--- |
| Nombre de user stories | 8 (US01 à US08) | 10 (US-01 à US-10) |
| Règles R1 à R8 couvertes (sur 8) | 0/8 complètes | 8/8 |
| Hypothèses inventées par l'IA | Priorisation inventée ; accès aux matchs limité aux membres d'une ligue | 9 codes d'erreur applicatifs proposés sans validation préalable (repérés en auto-critique) |
| Critères d'acceptation testables | Non : 1 phrase vague par US, sans valeurs ni cas d'erreur | Oui : 39 critères « Étant donné / Quand / Alors » avec scores, dates UTC et cas limites |
| Ce qui explique la différence | Prompt minimal zero-shot sans règles métier ni format imposé | Planification (questions Q1-Q7 tranchées), délimiteurs XML, règles R1-R8 fournies, format BDD imposé et auto-critique |