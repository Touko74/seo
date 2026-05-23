# SEO Analyzer

Outil d'analyse SEO intégrable dans un portfolio Next.js. Entre une URL et obtiens en quelques secondes un rapport complet sur les métriques SEO de la page.

## Ce qu'il analyse

- **Titre** (`<title>`) — présence et longueur optimale (30–60 caractères)
- **Meta description** — présence et longueur optimale (120–160 caractères)
- **Balises H1 / H2** — structure et hiérarchie
- **URL canonique** — présence de la balise `<link rel="canonical">`
- **robots.txt** — présence à la racine du domaine
- **sitemap.xml** — présence à la racine du domaine
- **Temps de réponse** — en millisecondes
- **Open Graph** — og:title, og:description, og:image
- **Images** — attributs `alt` manquants
- **Score global** — sur 100

## Stack

- **Framework** : Next.js 14
- **Front** : React + CSS Modules
- **Back** : API Route Next.js (`/api/analyze`) — fetch natif, aucune dépendance externe

## Installation standalone

```bash
git clone https://github.com/ton-username/seo-analyzer.git
cd seo-analyzer
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000).

## Intégration dans ton portfolio existant

1. **Copie les fichiers suivants** dans ton portfolio :
   - `components/SEOAnalyzer.jsx` → dans ton dossier `components/`
   - `styles/SEOAnalyzer.module.css` → dans ton dossier `styles/`
   - `pages/api/analyze.js` → dans ton dossier `pages/api/`

2. **Importe le composant** là où tu veux l'afficher :

```jsx
import SEOAnalyzer from '../components/SEOAnalyzer'

export default function ProjetSEO() {
  return (
    <main>
      <SEOAnalyzer />
    </main>
  )
}
```

3. **C'est tout.** Aucune dépendance à installer.

## Structure du projet

```
seo-analyzer/
├── components/
│   └── SEOAnalyzer.jsx      # Composant principal
├── pages/
│   ├── index.js             # Page de démo
│   └── api/
│       └── analyze.js       # Route API — analyse SEO
├── styles/
│   └── SEOAnalyzer.module.css
├── package.json
└── README.md
```

## Score — Détail des points

| Critère | Points |
|---|---|
| Title présent | +20 |
| Title longueur optimale (30–60) | +5 |
| Meta description présente | +20 |
| Meta description longueur optimale (120–160) | +5 |
| H1 unique | +15 |
| H2 présentes | +10 |
| Canonical présente | +10 |
| robots.txt présent | +5 |
| sitemap.xml présent | +5 |
| og:title présent | +3 |
| og:description présente | +2 |
| Images toutes avec alt | +5 |
| Temps de réponse < 1s | +5 |
| Temps de réponse < 3s | +2 |

**Total max : 100**
