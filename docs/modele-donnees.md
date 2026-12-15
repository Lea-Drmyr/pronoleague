# PronoLeague — Modèle de données PostgreSQL (v1)

**Source :** `specification.md`, spécification fonctionnelle v1 (US-01 à US-10, R1 à R8).  
**SGBD :** PostgreSQL. **Convention :** noms `snake_case`, identifiants UUID, instants `TIMESTAMPTZ` ; connexions applicatives configurées en UTC (`SET TIME ZONE 'UTC'`). PostgreSQL stocke les instants `TIMESTAMPTZ` indépendamment du fuseau d'affichage.

## 1. Entités et colonnes

`PK` = clé primaire ; `FK` = clé étrangère. « Défaut : aucun » signifie qu'une valeur doit être fournie si la colonne est NOT NULL.

### `users` — comptes et administrateurs globaux (US-01, US-07)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK |
| `email` | `TEXT` | NOT NULL | aucun | Adresse unique, normalisée en minuscules |
| `password_hash` | `TEXT` | NOT NULL | aucun | Hash de mot de passe, jamais le mot de passe en clair |
| `display_name` | `TEXT` | NOT NULL | aucun | Nom affiché |
| `is_global_admin` | `BOOLEAN` | NOT NULL | `FALSE` | Droit d'administration globale |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Création |

### `leagues` — ligues (US-02, US-03)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK |
| `name` | `TEXT` | NOT NULL | aucun | Nom de la ligue |
| `invite_code` | `TEXT` | NOT NULL | aucun | Code d'invitation unique |
| `created_by` | `UUID` | NOT NULL | aucun | FK vers `users.id` |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Création |

### `league_members` — adhésions (US-02, US-03, US-09)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `league_id` | `UUID` | NOT NULL | aucun | PK composite, FK vers `leagues.id` |
| `user_id` | `UUID` | NOT NULL | aucun | PK composite, FK vers `users.id` |
| `joined_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Adhésion |

### `matches` — catalogue global (US-04, US-05)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK |
| `home_team` | `TEXT` | NOT NULL | aucun | Équipe à domicile |
| `away_team` | `TEXT` | NOT NULL | aucun | Équipe à l'extérieur |
| `kickoff_at` | `TIMESTAMPTZ` | NOT NULL | aucun | Coup d'envoi |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Création |

### `predictions` — pronostics globaux (US-05, US-06, US-08)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `id` | `UUID` | NOT NULL | `gen_random_uuid()` | PK |
| `user_id` | `UUID` | NOT NULL | aucun | FK vers `users.id` |
| `match_id` | `UUID` | NOT NULL | aucun | FK vers `matches.id` |
| `home_score` | `INTEGER` | NOT NULL | aucun | Score domicile prédit, ≥ 0 |
| `away_score` | `INTEGER` | NOT NULL | aucun | Score extérieur prédit, ≥ 0 |
| `created_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Première saisie |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Dernière modification |

### `match_results` — résultats officiels (US-07, US-08, US-10)

| Colonne | Type PostgreSQL | Nullabilité | Défaut | Rôle |
|---|---|---|---|---|
| `match_id` | `UUID` | NOT NULL | aucun | PK et FK vers `matches.id` : un résultat au plus par match |
| `home_score` | `INTEGER` | NOT NULL | aucun | Score domicile officiel, ≥ 0 |
| `away_score` | `INTEGER` | NOT NULL | aucun | Score extérieur officiel, ≥ 0 |
| `updated_by` | `UUID` | NOT NULL | aucun | FK vers `users.id`, auteur de la dernière saisie/correction |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL | `CURRENT_TIMESTAMP` | Dernière saisie/correction |

**Choix de modélisation :** aucune table `league_matches` (les matchs sont globaux), `league_predictions` (le pronostic n'est pas dupliqué par ligue), `points` ou `standings` (valeurs dérivées). Une ligue affiche les points de ses membres sur tous les matchs disposant d'un résultat officiel, selon US-08 et US-10.

## 2. Relations et cardinalités

| Relation | Cardinalité | Suppression |
|---|---|---|
| `users` → `leagues` (`created_by`) | 1 utilisateur → 0..N ligues ; 1 ligue → 1 créateur | `RESTRICT` |
| `users` → `league_members` | 1 utilisateur → 0..N adhésions | `CASCADE` |
| `leagues` → `league_members` | 1 ligue → 0..N adhésions | `CASCADE` |
| `users` → `predictions` | 1 utilisateur → 0..N pronostics | `CASCADE` |
| `matches` → `predictions` | 1 match → 0..N pronostics | `CASCADE` |
| `matches` → `match_results` | 1 match → 0..1 résultat | `CASCADE` |
| `users` → `match_results` (`updated_by`) | 1 utilisateur → 0..N résultats saisis | `RESTRICT` |

Les adhésions matérialisent une relation N:N entre utilisateurs et ligues. Le créateur d'une ligue doit aussi devenir membre : l'opération de création doit insérer la ligue et son adhésion dans **une même transaction**. La FK seule ne garantit pas cette présence ; une procédure contrôlée ou un trigger différé serait nécessaire pour la rendre inconditionnelle côté base.

## 3. Contraintes d'intégrité

1. **PK** : `users.id`, `leagues.id`, `(league_id, user_id)` de `league_members`, `matches.id`, `predictions.id`, `match_results.match_id`.
2. **FK** : toutes les références du tableau précédent, avec leurs comportements `ON DELETE` explicites.
3. **R5** : `UNIQUE (user_id, match_id)` sur `predictions`, indépendamment des ligues.
4. **Codes d'invitation** : `UNIQUE (invite_code)` et `CHECK (btrim(invite_code) <> '')` ; code fourni par le service lors de la création, avec gestion des collisions d'unicité.
5. **Emails** : `UNIQUE (email)` et `CHECK` de normalisation (`email = lower(btrim(email))`) ; validation complète du format côté application.
6. **Adhésions** : `PRIMARY KEY (league_id, user_id)` empêche toute double inscription.
7. **Scores** : `CHECK (home_score >= 0)` et `CHECK (away_score >= 0)` sur `predictions` et `match_results` ; `INTEGER NOT NULL` exclut les fractions et les valeurs nulles.
8. **R4** : trigger `BEFORE INSERT OR UPDATE` sur `predictions`, comparant l'instant serveur `clock_timestamp()` à `matches.kickoff_at` ; interdit toute saisie ou modification dès le coup d'envoi. Un trigger complémentaire interdit de déplacer le coup d'envoi à un instant antérieur ou égal à la dernière modification d'un pronostic existant.
9. **Résultats officiels** : trigger interdisant leur saisie avant le coup d'envoi et vérifiant que `updated_by` est administrateur global. Les corrections sont autorisées après le coup d'envoi ; la spécification ne fournit pas de champ de fin de match, donc « match terminé » doit être validé par le service métier ou par une future donnée de statut/fin.
10. **R1–R3, R8** : calcul déterministe en SQL ; `3` pour score exact, `1` pour issue correcte, `0` sinon ; tri par points puis scores exacts, ex æquo conservés via `RANK()`.
11. **R6–R7** : confidentialité à faire respecter **dans les requêtes serveur et les privilèges/RLS PostgreSQL**. Les FK et CHECK ne contrôlent pas la visibilité des lignes. Ne jamais donner à un rôle client un accès `SELECT` direct non filtré à `predictions` ou au classement.

**Limite importante :** les triggers SQL ci-dessous protègent les écritures métier même si l'API omet un contrôle. Le contrôle d'identité du demandeur (et donc l'interdiction d'usurper `updated_by` ou `user_id`) nécessite une connexion PostgreSQL à privilèges limités, une couche d'API fiable ou des fonctions `SECURITY DEFINER` contrôlées. Ne pas exposer les tables en écriture directe aux clients.

## 4. Diagramme entité-relation (Mermaid)

```mermaid
erDiagram
    users ||--o{ leagues : creates
    users ||--o{ league_members : joins
    leagues ||--o{ league_members : includes
    users ||--o{ predictions : submits
    matches ||--o{ predictions : receives
    matches ||--o| match_results : has
    users ||--o{ match_results : updates

    users {
        UUID id PK
        TEXT email UK
        TEXT password_hash
        TEXT display_name
        BOOLEAN is_global_admin
        TIMESTAMPTZ created_at
    }
    leagues {
        UUID id PK
        TEXT name
        TEXT invite_code UK
        UUID created_by FK
        TIMESTAMPTZ created_at
    }
    league_members {
        UUID league_id PK,FK
        UUID user_id PK,FK
        TIMESTAMPTZ joined_at
    }
    matches {
        UUID id PK
        TEXT home_team
        TEXT away_team
        TIMESTAMPTZ kickoff_at
        TIMESTAMPTZ created_at
    }
    predictions {
        UUID id PK
        UUID user_id FK
        UUID match_id FK
        INTEGER home_score
        INTEGER away_score
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }
    match_results {
        UUID match_id PK,FK
        INTEGER home_score
        INTEGER away_score
        UUID updated_by FK
        TIMESTAMPTZ updated_at
    }
```

## 5. Stocker les points ou les recalculer ? (5 lignes)

- **Stockage :** classements rapides, mais duplication des données et synchronisation obligatoire après chaque correction.
- **Stockage :** triggers/transactions de recalcul complexes, risque de totaux périmés.
- **Recalcul :** aucune incohérence persistante après correction d'un résultat officiel.
- **Recalcul :** requêtes plus coûteuses lorsque le nombre de matchs, membres et ligues augmente.
- **Recommandation v1 :** recalcul SQL à la lecture ; envisager une vue matérialisée rafraîchie si les mesures de performance le justifient.

## 6. Script SQL PostgreSQL complet

Le script suivant crée les six tables, leurs contraintes, les index utiles et les triggers d'intégrité temporelle et d'autorisation de saisie des résultats. À exécuter sur une base PostgreSQL récente, avec les droits de création nécessaires.

```sql
BEGIN;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    is_global_admin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_email_normalized CHECK (
        email = lower(btrim(email)) AND email <> ''
    ),
    CONSTRAINT users_password_hash_nonempty CHECK (btrim(password_hash) <> ''),
    CONSTRAINT users_display_name_nonempty CHECK (btrim(display_name) <> '')
);

CREATE TABLE leagues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    invite_code TEXT NOT NULL,
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT leagues_invite_code_unique UNIQUE (invite_code),
    CONSTRAINT leagues_name_nonempty CHECK (btrim(name) <> ''),
    CONSTRAINT leagues_invite_code_nonempty CHECK (btrim(invite_code) <> '')
);

CREATE TABLE league_members (
    league_id UUID NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (league_id, user_id)
);

CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    home_team TEXT NOT NULL,
    away_team TEXT NOT NULL,
    kickoff_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT matches_home_team_nonempty CHECK (btrim(home_team) <> ''),
    CONSTRAINT matches_away_team_nonempty CHECK (btrim(away_team) <> ''),
    CONSTRAINT matches_different_teams CHECK (home_team <> away_team)
);

CREATE TABLE predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
    home_score INTEGER NOT NULL CHECK (home_score >= 0),
    away_score INTEGER NOT NULL CHECK (away_score >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT predictions_user_match_unique UNIQUE (user_id, match_id)
);

CREATE TABLE match_results (
    match_id UUID PRIMARY KEY REFERENCES matches(id) ON DELETE CASCADE,
    home_score INTEGER NOT NULL CHECK (home_score >= 0),
    away_score INTEGER NOT NULL CHECK (away_score >= 0),
    updated_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_league_members_user_id ON league_members(user_id);
CREATE INDEX idx_predictions_match_id ON predictions(match_id);
CREATE INDEX idx_matches_kickoff_at ON matches(kickoff_at);
CREATE INDEX idx_leagues_created_by ON leagues(created_by);
CREATE INDEX idx_match_results_updated_by ON match_results(updated_by);

-- R4 : verrouiller le match afin de sérialiser une modification du coup
-- d'envoi avec la saisie du pronostic.
CREATE FUNCTION enforce_prediction_deadline()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_kickoff TIMESTAMPTZ;
BEGIN
    IF TG_OP = 'UPDATE' AND
       (NEW.user_id IS DISTINCT FROM OLD.user_id OR
        NEW.match_id IS DISTINCT FROM OLD.match_id OR
        NEW.id IS DISTINCT FROM OLD.id) THEN
        RAISE EXCEPTION 'Prediction identity cannot be changed';
    END IF;

    SELECT kickoff_at INTO v_kickoff
    FROM matches WHERE id = NEW.match_id FOR SHARE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Match not found';
    END IF;
    IF clock_timestamp() >= v_kickoff THEN
        RAISE EXCEPTION 'PREDICTION_CLOSED';
    END IF;

    IF TG_OP = 'INSERT' THEN
        NEW.created_at := clock_timestamp();
    ELSE
        NEW.created_at := OLD.created_at;
    END IF;
    NEW.updated_at := clock_timestamp();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prediction_deadline
BEFORE INSERT OR UPDATE ON predictions
FOR EACH ROW EXECUTE FUNCTION enforce_prediction_deadline();

-- Ne pas rendre rétroactivement tardif un pronostic existant.
CREATE FUNCTION protect_match_kickoff()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.kickoff_at IS DISTINCT FROM OLD.kickoff_at AND EXISTS (
        SELECT 1 FROM predictions p
        WHERE p.match_id = NEW.id AND p.updated_at >= NEW.kickoff_at
    ) THEN
        RAISE EXCEPTION 'Kickoff conflicts with existing predictions';
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_match_kickoff
BEFORE UPDATE OF kickoff_at ON matches
FOR EACH ROW EXECUTE FUNCTION protect_match_kickoff();

-- Seul un administrateur global peut être déclaré auteur d'un résultat.
-- Le rôle SQL de l'API doit empêcher l'usurpation de updated_by.
CREATE FUNCTION enforce_official_result()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
DECLARE
    v_kickoff TIMESTAMPTZ;
BEGIN
    SELECT kickoff_at INTO v_kickoff
    FROM matches WHERE id = NEW.match_id FOR SHARE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Match not found';
    END IF;
    IF clock_timestamp() < v_kickoff THEN
        RAISE EXCEPTION 'Match has not started';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM users
        WHERE id = NEW.updated_by AND is_global_admin = TRUE
    ) THEN
        RAISE EXCEPTION 'ADMIN_REQUIRED';
    END IF;
    IF TG_OP = 'UPDATE' AND NEW.match_id IS DISTINCT FROM OLD.match_id THEN
        RAISE EXCEPTION 'Result match cannot be changed';
    END IF;
    NEW.updated_at := clock_timestamp();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_official_result
BEFORE INSERT OR UPDATE ON match_results
FOR EACH ROW EXECUTE FUNCTION enforce_official_result();

COMMIT;
```

### Requête de classement : R1–R3, R5 et R8

La requête suivante prend `$1` comme identifiant UUID de ligue. **Elle doit être exécutée uniquement après vérification que l'utilisateur authentifié est membre de cette ligue** (R6). Elle ne révèle aucun pronostic individuel et calcule les résultats depuis les pronostics uniques du catalogue global.

```sql
WITH scored AS (
    SELECT p.user_id,
           CASE
               WHEN p.home_score = r.home_score
                AND p.away_score = r.away_score THEN 3
               WHEN sign(p.home_score - p.away_score)
                  = sign(r.home_score - r.away_score) THEN 1
               ELSE 0
           END AS points,
           (p.home_score = r.home_score
            AND p.away_score = r.away_score)::INTEGER AS exact_score
    FROM predictions p
    JOIN match_results r ON r.match_id = p.match_id
), totals AS (
    SELECT lm.user_id, u.display_name,
           COALESCE(SUM(s.points), 0)::BIGINT AS total_points,
           COALESCE(SUM(s.exact_score), 0)::BIGINT AS exact_scores
    FROM league_members lm
    JOIN users u ON u.id = lm.user_id
    LEFT JOIN scored s ON s.user_id = lm.user_id
    WHERE lm.league_id = $1
    GROUP BY lm.user_id, u.display_name
)
SELECT RANK() OVER (
           ORDER BY total_points DESC, exact_scores DESC
       ) AS rank,
       user_id, display_name, total_points, exact_scores
FROM totals
ORDER BY total_points DESC, exact_scores DESC, display_name, user_id;
```

`RANK()` attribue le même rang aux membres à égalité de points **et** de scores exacts. `display_name` et `user_id` servent uniquement à stabiliser l'ordre d'affichage, pas à départager les rangs.

### Confidentialité et contrôle d'accès (R6, R7)

- **US-06 / R7 :** avant `kickoff_at`, une requête de consultation ne doit renvoyer que `predictions.user_id = utilisateur_authentifié`. À partir de `kickoff_at`, les pronostics des autres deviennent consultables **dans le périmètre des ligues communes autorisées**.
- **US-09 / R6 :** vérifier l'existence de `(league_id, utilisateur_authentifié)` dans `league_members` avant d'exécuter la requête de classement ; retourner `LEAGUE_MEMBERSHIP_REQUIRED` sinon. Une session absente entraîne HTTP 401.
- **PostgreSQL :** pour une protection complète en base, activer RLS sur `predictions`, `league_members` et les autres tables exposées, avec des politiques utilisant une identité serveur fiable ; sinon n'autoriser que des fonctions SQL d'accès contrôlé et retirer les privilèges directs aux rôles clients. Le script de création ci-dessus ne configure **pas** RLS car le mécanisme d'identité SQL de l'application n'est pas défini par la spécification.
- **US-07 :** réserver les écritures sur `match_results` à une opération serveur authentifiée comme administrateur global. La vérification `updated_by` dans le trigger n'est pas, à elle seule, une authentification.

### Points d'attention et tests de validation

1. **US-02 :** transaction de création d'une ligue + insertion du créateur dans `league_members` ; rollback si l'une échoue.
2. **US-03 :** seconde adhésion identique rejetée par PK composite ; mapper l'erreur d'unicité vers `ALREADY_MEMBER`.
3. **US-05 / R4 :** insertion à `kickoff_at - 1 seconde` acceptée ; insertion et mise à jour à `kickoff_at` rejetées. Utiliser l'horloge du serveur DB, jamais une date déclarée par le client.
4. **US-05 / R5 :** deux insertions concurrentes pour `(user_id, match_id)` ne peuvent produire deux lignes ; une modification doit être un `UPDATE` de la même ligne.
5. **US-06 / R7 :** vérifier aussi le **corps JSON complet** de la réponse : aucun score d'un autre joueur avant le coup d'envoi.
6. **US-07 :** score négatif rejeté par `CHECK` ; contrôle de fin de match encore à préciser, car seule la date de début figure dans la v1.
7. **US-08 / US-10 :** correction de `2–1` vers `1–1` fait passer un pronostic `2–1` de 3 à 0 point sans donnée obsolète.
8. **US-09 / R8 :** deux joueurs à 10 points et 3 scores exacts ont le même rang ; 3 scores exacts passent devant 2.

**Hypothèses techniques ajoutées (non imposées par la v1) :** identifiants UUID, nom d'affichage obligatoire, hash de mot de passe, indicateur d'administrateur global, auteur et date de correction, stratégie de suppression, normalisation des emails, interdiction de modifier l'identité d'un pronostic et interdiction d'avancer un coup d'envoi de façon incompatible avec les pronostics existants. Elles devront être validées avant mise en production.

## Décision du groupe : points stockés ou recalculés ?

**Choix retenu : les points sont recalculés à la volée à chaque affichage du classement** (sans colonne `points` stockée dans `predictions`).

**Justification :**
- **Source de vérité unique (Q5)** : si un administrateur corrige le résultat officiel d'un match dans `match_results`, tous les classements reflètent immédiatement la correction sans risque d'incohérence ou de désynchronisation en base.
- **Simplicité et maintenabilité** : aucune logique de mise à jour en cascade ni de colonne dérivée à synchroniser.
- **Performance largement suffisante** : pour des ligues entre amis (quelques dizaines de joueurs et quelques centaines de matchs), une agrégation SQL indexée sur `predictions` et `match_results` s'exécute en quelques millisecondes.