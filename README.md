# Theodo — Gestion de projets et de tâches

Application web de gestion de projets, de tâches et de workflows. Elle permet de
définir un modèle d'états, de visualiser les tâches dans un tableau Kanban et de
modifier le workflow sous forme de graphe.

L'application inclut un éditeur de texte riche pour les descriptions de tâches,
avec prise en charge du Markdown, des tableaux, des listes, des emojis, des
mentions et de la coloration syntaxique.

## Fonctionnalités

- Création et modification de projets et de workflows.
- Gestion des tâches dans un tableau Kanban.
- Déplacement et réordonnancement des tâches par glisser-déposer.
- Configuration des états et des transitions d'un workflow sous forme de graphe.
- Validation des formulaires et messages d'erreur traduits en français et en anglais.
- Éditeur de texte riche pour les descriptions de tâches.
- Persistance partagée des tâches dans PostgreSQL.
- Interface responsive avec prise en charge des thèmes clair et sombre.

## Technologies utilisées

| Technologie | Utilisation dans le projet |
| --- | --- |
| [Vue 3](https://vuejs.org/) | Construction des composants et gestion de la réactivité de l'interface. |
| [Nuxt 4](https://nuxt.com/) | Framework de l'application : routing, configuration, rendu et API serveur. |
| [Nuxt UI](https://ui.nuxt.com/) | Composants d'interface accessibles : formulaires, modales, menus et tableaux de bord. |
| [Tailwind CSS](https://tailwindcss.com/) | Mise en forme avec des classes utilitaires et des tokens de design. |
| [Vue Flow](https://vueflow.dev/) | Affichage et édition visuelle des états et des transitions d'un workflow. |
| [Vue Draggable](https://github.com/SortableJS/vue.draggable.next) | Déplacement et réordonnancement des tâches dans le tableau Kanban. |
| [Zod](https://zod.dev/) | Validation typée des données saisies dans les formulaires. |
| [Pinia](https://pinia.vuejs.org/) | Gestion de l'état des projets, des workflows et des tâches. |
| [Tiptap](https://tiptap.dev/) | Éditeur de texte riche utilisé pour les descriptions de tâches. |
| [Nuxt i18n](https://i18n.nuxtjs.org/) | Internationalisation de l'application avec le français et l'anglais, configurés dans `i18n/locales/`. |
| [TypeScript](https://www.typescriptlang.org/) | Typage statique du code client, serveur et des modèles partagés. |
| [PostgreSQL](https://www.postgresql.org/) | Persistance partagée des tâches entre les utilisateurs et les sessions. |
| [Drizzle ORM](https://orm.drizzle.team/) | Accès typé à PostgreSQL depuis les endpoints serveur. |

## Prérequis

- Node.js 20 ou une version plus récente.
- pnpm 12 ou une version compatible avec le projet.

Vérifier les versions installées :

```bash
node --version
pnpm --version
```

## Installation locale

Cloner le dépôt, puis installer les dépendances :

```bash
git clone https://github.com/domutala/theodo-test
cd theodo-test
pnpm install
```

Configurez ensuite la connexion PostgreSQL dans `.env` :

```bash
cp .env.example .env
```

Renseignez `DATABASE_URL`, puis créez la table des tâches :

```bash
psql "$DATABASE_URL" -f server/database/schema.sql
```

## Lancer l'application en développement

Démarrer le serveur de développement :

```bash
pnpm dev
```

L'application est ensuite accessible à l'adresse suivante :

<http://localhost:3000>

## Commandes disponibles

```bash
pnpm dev        # Lancer le serveur de développement
pnpm build      # Construire l'application pour la production
pnpm preview    # Prévisualiser la build de production
pnpm lint       # Vérifier la qualité et le formatage du code
pnpm typecheck  # Vérifier les types TypeScript et Vue
pnpm db:push    # Synchroniser le schéma Drizzle avec PostgreSQL
pnpm db:generate # Générer une migration Drizzle
pnpm db:migrate # Appliquer les migrations PostgreSQL
```

Les commandes `db:push` et `db:generate` utilisent `DATABASE_URL` depuis le
fichier `.env`. Utilisez `db:push` pour synchroniser rapidement le schéma en
développement, puis `db:generate` et `db:migrate` pour versionner et appliquer
les migrations dans les environnements partagés ou de production.

## Structure principale

```text
app/
├── components/       # Composants de l'interface et de l'éditeur
├── composables/      # Logique réutilisable de l'éditeur et des interactions
├── pages/            # Pages Nuxt et routes de l'application
├── plugins/          # Plugins Nuxt, notamment la persistance Pinia
└── store/            # Stores Pinia des projets, modèles et tâches
i18n/locales/         # Traductions française et anglaise
server/api/           # Endpoint serveur d'upload d'images
shared/               # Types et logique partagés entre le client et le serveur
```

## Production

Construire et prévisualiser l'application localement :

```bash
pnpm build
pnpm preview
```
