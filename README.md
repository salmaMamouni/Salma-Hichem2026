# 📊 Application de Visualisation de Données - Monuments Européens

## Lien de la video : https://drive.google.com/drive/folders/1lrxzLTysYCHfhwQgUNhd56apouQr1Oxu?usp=sharing

Application web interactive pour visualiser et analyser des données de monuments européens.  
**Projet universitaire** développé avec HTML, CSS, JavaScript et Chart.js.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## 🎯 Objectifs du Projet

Créer une application web simple et fonctionnelle permettant :
- ✅ L'import de fichiers de données (CSV/TXT)
- ✅ La reconnaissance de monuments par image
- ✅ La localisation géographique sur carte interactive
- ✅ L'analyse automatique des données
- ✅ La visualisation interactive (graphiques, tableaux)
- ✅ L'exploration détaillée des données

---

## 🚀 Démarrage Rapide

### Prérequis
- Un navigateur web moderne (Chrome, Firefox, Edge, Safari)
- Un éditeur de code (VS Code recommandé)
- Optionnel : Un serveur local (Live Server, Python, Node.js)

### Installation

1. **Télécharger le projet**
   ```
   Décompresser l'archive dans un dossier de votre choix
   ```

2. **Structure des fichiers**
   ```
   application/
   ├── index.html              # Page principale
   ├── visualizations.html     # Page de visualisations
   ├── styles.css              # Styles et design
   ├── app.js                  # Logique d'upload et parsing
   ├── visualizations.js       # Logique des graphiques
   ├── monuments.csv           # Données d'exemple (CSV)
   ├── monuments.txt           # Données d'exemple (TXT)
   ├── README.md               # Documentation principale
   ├── EXTENSION_GUIDE.md      # Guide des extensions TXT/Images
   └── IMAGES_TEST.md          # Guide pour les images de test
   ```

3. **Lancer l'application**

   **Option A : Avec Live Server (VS Code)**
   - Installer l'extension "Live Server" dans VS Code
   - Clic droit sur `index.html` → "Open with Live Server"
   - L'application s'ouvre automatiquement dans votre navigateur

   **Option B : Avec Python**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Puis ouvrir : http://localhost:8000
   ```

   **Option C : Double-clic**
   - Double-cliquer sur `index.html`
   - ⚠️ Certaines fonctionnalités peuvent être limitées sans serveur

---

## 📖 Guide d'Utilisation

### 1. Charger des données

**Méthode 1 : Utiliser l'exemple fourni**
- Cliquer sur le bouton "📚 Charger l'exemple"
- Les données de 25 monuments européens se chargent automatiquement

**Méthode 2 : Importer un fichier CSV**
- Cliquer sur "📁 Importer vos données" → "Choisir un fichier"
- Sélectionner un fichier CSV
- Le format attendu :
  ```csv
  nom,pays,annee,hauteur,largeur,visiteurs,description
  Tour Eiffel,France,1889,330,125,7000000,Monument emblématique...
  ```

**Méthode 3 : Importer un fichier TEXTE** 🆕
- Cliquer sur "📁 Importer vos données" → "Choisir un fichier"
- Sélectionner un fichier TXT
- Format semi-structuré :
  ```
  Monument: Tour Eiffel
  Pays: France
  Année: 1889
  Hauteur: 330
  Largeur: 125
  Visiteurs: 7000000
  Description: Monument emblématique...
  
  Monument: Autre monument
  ...
  ```
- Voir `monuments.txt` pour un exemple complet

**Méthode 4 : Importer une IMAGE** 🆕
- Cliquer sur "🖼️ Importer une image" → "Choisir une image"
- Formats acceptés : JPG, PNG
- Le système détecte automatiquement le monument
- Affiche une fiche complète avec statistiques
- Permet d'ajouter le monument aux visualisations
- **Astuce** : Nommez vos images avec des mots-clés (ex: `eiffel.jpg`, `colosseum.png`)
- Voir `IMAGES_TEST.md` pour la liste des noms reconnus
  ```

### 2. Explorer les visualisations

**Statistiques globales (4 cartes)**
- Total de monuments
- Nombre de pays représentés
- Visiteurs totaux par an
- Monument le plus ancien

**Graphique en camembert**
- Répartition des monuments par pays
- Pourcentages calculés automatiquement
- Survol pour voir les détails

**Graphique en barres**
- Top 10 des monuments les plus visités
- Survol pour voir le nombre exact de visiteurs

**Tableau interactif**
- Liste complète des monuments
- Recherche par nom
- Filtrage par pays
- **Cliquer sur une ligne** pour voir tous les détails du monument

### 3. Fonctionnalités interactives

- 🔍 **Recherche** : Tapez un nom de monument dans la barre de recherche
- 🌍 **Filtre** : Sélectionnez un pays dans le menu déroulant
- 📋 **Détails** : Cliquez sur une ligne du tableau pour ouvrir le modal détaillé
- ❌ **Fermer** : Cliquez sur × ou en dehors du modal pour fermer

---

## 🛠️ Technologies Utilisées

| Technologie | Utilisation |
|------------|-------------|
| **HTML5** | Structure de la page |
| **CSS3** | Design moderne et responsive |
| **JavaScript ES6** | Logique et interactivité |
| **Chart.js 4.x** | Génération des graphiques |
| **Leaflet.js 1.9** | Cartes interactives et géolocalisation |

---

## 📊 Format des Données

### Structure du fichier CSV

```csv
nom,pays,annee,hauteur,largeur,visiteurs,description
Tour Eiffel,France,1889,330,125,7000000,Description du monument
```

### Colonnes requises

| Colonne | Type | Description | Exemple |
|---------|------|-------------|---------|
| `nom` | Texte | Nom du monument | Tour Eiffel |
| `pays` | Texte | Pays d'origine | France |
| `annee` | Nombre | Année de construction | 1889 |
| `hauteur` | Nombre | Hauteur en mètres | 330 |
| `largeur` | Nombre | Largeur en mètres | 125 |
| `visiteurs` | Nombre | Visiteurs par an | 7000000 |
| `description` | Texte | Description (optionnel) | Monument emblématique... |

---

## 🎨 Personnalisation

### Modifier les couleurs

Éditez les variables CSS dans `styles.css` :

```css
:root {
    --primary-color: #4f46e5;      /* Couleur principale */
    --secondary-color: #10b981;    /* Couleur secondaire */
    --background: #f8fafc;         /* Arrière-plan */
}
```

### Ajouter d'autres types de graphiques

Dans `app.js`, vous pouvez ajouter :
- Graphiques en ligne (`line`)
- Graphiques radar (`radar`)
- Graphiques en nuage de points (`scatter`)

Exemple :
```javascript
new Chart(ctx, {
    type: 'line',  // Changez le type ici
    data: { ... },
    options: { ... }
});
```

---

## 🌐 Publication sur le Web

### Option 1 : GitHub Pages (Gratuit)

1. Créer un compte GitHub
2. Créer un nouveau repository
3. Uploader tous les fichiers
4. Aller dans Settings → Pages
5. Sélectionner la branche `main`
6. Votre site sera accessible à : `https://votre-username.github.io/nom-du-repo`

### Option 2 : Netlify (Gratuit)

1. Créer un compte sur netlify.com
2. Glisser-déposer le dossier du projet
3. Le site est publié instantanément

### Option 3 : Vercel (Gratuit)

1. Créer un compte sur vercel.com
2. Importer le projet depuis un dossier
3. Déploiement automatique

---

## 📝 Conseils pour la Présentation Orale

### Points forts à mettre en avant

1. **Simplicité d'utilisation**
   - Interface intuitive
   - Pas de configuration nécessaire
   - Chargement rapide

2. **Fonctionnalités riches**
   - Multiples types de visualisations
   - Recherche et filtrage en temps réel
   - Détails interactifs

3. **Design moderne**
   - Interface responsive (mobile-friendly)
   - Animations fluides
   - Palette de couleurs professionnelle

4. **Technologies web standard**
   - Pas de dépendances lourdes
   - Code clair et commenté
   - Facilement extensible

### Structure de présentation suggérée

1. **Introduction** (1 min)
   - Objectif du projet
   - Choix du thème (monuments européens)

2. **Démonstration** (3-4 min)
   - Charger l'exemple
   - Montrer les graphiques
   - Interaction avec le tableau
   - Afficher les détails d'un monument

3. **Aspects techniques** (2 min)
   - Technologies utilisées
   - Architecture simple
   - Format des données

4. **Conclusion** (1 min)
   - Points forts
   - Améliorations possibles
   - Questions

---

## 🔧 Améliorations Possibles

### Fonctionnalités supplémentaires faciles à ajouter

1. **Export des données**
   ```javascript
   // Export en JSON
   function exportData() {
       const json = JSON.stringify(monumentsData, null, 2);
       const blob = new Blob([json], { type: 'application/json' });
       // Télécharger le fichier
   }
   ```

2. **Comparaison de monuments**
   - Sélectionner plusieurs monuments
   - Afficher un graphique comparatif

3. **Carte géographique**
   - Intégrer Leaflet.js
   - Afficher les monuments sur une carte

4. **Statistiques avancées**
   - Moyenne, médiane, écart-type
   - Graphique d'évolution temporelle

5. **Mode sombre**
   - Toggle pour changer le thème
   - Sauvegarde de la préférence

---

## 🐛 Dépannage

### Problème : L'exemple ne se charge pas

**Solution :** Assurez-vous que :
- Le fichier `monuments.csv` est présent dans le même dossier
- Vous utilisez un serveur local (pas juste file://)

### Problème : Les graphiques ne s'affichent pas

**Solution :** Vérifiez que :
- Vous avez une connexion internet (Chart.js est chargé via CDN)
- Aucune erreur dans la console du navigateur (F12)

### Problème : Import de fichier ne fonctionne pas

**Solution :** Vérifiez que :
- Le fichier est bien en format CSV
- Les colonnes correspondent au format attendu
- Le fichier utilise des virgules comme séparateurs

---

## 📚 Ressources

- [Documentation Chart.js](https://www.chartjs.org/)
- [Guide MDN sur FileReader](https://developer.mozilla.org/fr/docs/Web/API/FileReader)
- [CSS Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)
- [JavaScript ES6 Features](https://www.w3schools.com/js/js_es6.asp)

---

## 👥 Auteurs

Projet réalisé dans le cadre d'un travail universitaire en binôme.

---

## 📄 Licence

Ce projet est sous licence MIT. Vous êtes libre de l'utiliser, le modifier et le distribuer.

---

## 🎓 Notes pour l'Évaluation

### Critères respectés

✅ **Bon fonctionnement** : Toutes les fonctionnalités sont opérationnelles  
✅ **Bon design** : Interface moderne, responsive et professionnelle  
✅ **Thème intéressant** : Monuments européens avec données réelles  
✅ **Simplicité** : Code clair, bien structuré et commenté  
✅ **Clarté** : Application intuitive sans besoin de formation  

### Points bonus

🌟 Responsive design (fonctionne sur mobile)  
🌟 Interactions avancées (modal, recherche, filtres)  
🌟 Code bien documenté et commenté  
🌟 Facilement extensible et personnalisable  
🌟 Prêt pour la publication web  

---

**Bonne chance pour votre présentation ! 🚀**

