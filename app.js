/* ========================================
   APPLICATION DE VISUALISATION DE DONNÉES
   Page d'accueil - Upload et redirection
   ======================================== */

// Variables globales
let monumentsData = [];

// Éléments DOM
const fileInput = document.getElementById('fileInput');
const imageInput = document.getElementById('imageInput');
const loadExampleBtn = document.getElementById('loadExampleBtn');
const statusMessage = document.getElementById('statusMessage');
const fileInfo = document.getElementById('fileInfo');
const imageInfo = document.getElementById('imageInfo');
const imageModal = document.getElementById('imageModal');
const closeImageModal = document.getElementById('closeImageModal');

/* ========================================
   ÉVÉNEMENTS
   ======================================== */

// Import de fichier
fileInput.addEventListener('change', handleFileUpload);

// Import d'image
imageInput.addEventListener('change', handleImageUpload);

// Charger l'exemple
loadExampleBtn.addEventListener('click', loadExampleData);

// Fermer le modal image
if (closeImageModal) {
    closeImageModal.addEventListener('click', closeImageModalFunc);
}
if (imageModal) {
    imageModal.addEventListener('click', (e) => {
        if (e.target === imageModal) closeImageModalFunc();
    });
}

/* ========================================
   GESTION DE L'IMPORT DE FICHIER
   ======================================== */

function handleFileUpload(event) {
    const file = event.target.files[0];
    
    if (!file) {
        showStatus('Aucun fichier sélectionné', 'error');
        return;
    }
    
    // Vérifier l'extension
    const fileName = file.name;
    const extension = fileName.split('.').pop().toLowerCase();
    
    if (!['csv', 'txt'].includes(extension)) {
        showStatus('Format non supporté. Utilisez un fichier CSV ou TXT', 'error');
        return;
    }
    
    fileInfo.textContent = `📄 Fichier chargé : ${fileName}`;
    showStatus('📖 Analyse du fichier en cours...', 'success');
    
    // Lire le fichier
    const reader = new FileReader();
    reader.onload = function(e) {
        const content = e.target.result;
        
        // Choisir le bon parser selon l'extension
        if (extension === 'csv') {
            parseCSV(content);
        } else if (extension === 'txt') {
            parseTXT(content);
        }
    };
    reader.onerror = function() {
        showStatus('Erreur lors de la lecture du fichier', 'error');
    };
    reader.readAsText(file);
}

/* ========================================
   CHARGEMENT DES DONNÉES D'EXEMPLE
   ======================================== */

function loadExampleData() {
    showStatus('📚 Chargement de l\'exemple en cours...', 'success');
    
    // Charger le fichier monuments.csv
    fetch('monuments.csv')
        .then(response => {
            if (!response.ok) throw new Error('Fichier non trouvé');
            return response.text();
        })
        .then(data => {
            fileInfo.textContent = '📄 Fichier chargé : monuments.csv (exemple)';
            parseCSV(data);
        })
        .catch(error => {
            showStatus('❌ Impossible de charger l\'exemple. Assurez-vous que monuments.csv est présent.', 'error');
            console.error(error);
        });
}

/* ========================================
   PARSEUR CSV
   ======================================== */

function parseCSV(content) {
    try {
        const lines = content.trim().split('\n');
        
        if (lines.length < 2) {
            showStatus('Le fichier est vide ou mal formaté', 'error');
            return;
        }
        
        // Extraire les en-têtes
        const headers = lines[0].split(',').map(h => h.trim());
        
        // Valider les colonnes requises
        const requiredColumns = ['nom', 'pays', 'annee', 'hauteur', 'visiteurs'];
        const hasRequiredColumns = requiredColumns.every(col => 
            headers.some(h => h.toLowerCase().includes(col))
        );
        
        if (!hasRequiredColumns) {
            showStatus('Le fichier CSV doit contenir : nom, pays, annee, hauteur, visiteurs', 'error');
            return;
        }
        
        // Parser les données
        monumentsData = [];
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            
            if (values.length === headers.length) {
                const monument = {
                    nom: values[0],
                    pays: values[1],
                    annee: parseInt(values[2]),
                    hauteur: parseFloat(values[3]),
                    largeur: parseFloat(values[4]) || 0,
                    visiteurs: parseInt(values[5]),
                    description: values[6] || ''
                };
                monumentsData.push(monument);
            }
        }
        
        if (monumentsData.length === 0) {
            showStatus('Aucune donnée valide trouvée', 'error');
            return;
        }
        
        // Sauvegarder les données dans localStorage
        localStorage.setItem('monumentsData', JSON.stringify(monumentsData));
        
        // Afficher un message de succès
        showStatus(`✅ ${monumentsData.length} monuments chargés ! Redirection vers les visualisations...`, 'success');
        
        // Rediriger vers la page de visualisation après 1.5 secondes
        setTimeout(() => {
            window.location.href = 'visualizations.html';
        }, 1500);
        
    } catch (error) {
        showStatus('❌ Erreur lors de l\'analyse du fichier : ' + error.message, 'error');
        console.error(error);
    }
}

/* ========================================
   PARSEUR TXT (FORMAT SEMI-STRUCTURÉ)
   ======================================== */

function parseTXT(content) {
    try {
        monumentsData = [];
        
        // Séparer les blocs de monuments (séparés par ligne vide)
        const blocks = content.trim().split(/\n\s*\n/);
        
        if (blocks.length === 0) {
            showStatus('Le fichier est vide', 'error');
            return;
        }
        
        // Parser chaque bloc
        blocks.forEach(block => {
            const lines = block.trim().split('\n');
            const monument = {};
            
            lines.forEach(line => {
                // Format attendu: "Clé: Valeur"
                const colonIndex = line.indexOf(':');
                if (colonIndex !== -1) {
                    const key = line.substring(0, colonIndex).trim().toLowerCase();
                    const value = line.substring(colonIndex + 1).trim();
                    
                    // Mapper les clés vers les propriétés attendues
                    switch(key) {
                        case 'monument':
                            monument.nom = value;
                            break;
                        case 'pays':
                            monument.pays = value;
                            break;
                        case 'année':
                        case 'annee':
                            monument.annee = parseInt(value);
                            break;
                        case 'hauteur':
                            monument.hauteur = parseFloat(value);
                            break;
                        case 'largeur':
                            monument.largeur = parseFloat(value);
                            break;
                        case 'visiteurs':
                            monument.visiteurs = parseInt(value);
                            break;
                        case 'description':
                            monument.description = value;
                            break;
                    }
                }
            });
            
            // Valider que le monument a les champs requis
            if (monument.nom && monument.pays && monument.annee && 
                monument.hauteur && monument.visiteurs) {
                monumentsData.push(monument);
            }
        });
        
        if (monumentsData.length === 0) {
            showStatus('❌ Aucune donnée valide trouvée dans le fichier TXT', 'error');
            return;
        }
        
        // Sauvegarder les données dans localStorage
        localStorage.setItem('monumentsData', JSON.stringify(monumentsData));
        
        // Afficher un message de succès
        showStatus(`✅ ${monumentsData.length} monuments chargés depuis TXT ! Redirection...`, 'success');
        
        // Rediriger vers la page de visualisation après 1.5 secondes
        setTimeout(() => {
            window.location.href = 'visualizations.html';
        }, 1500);
        
    } catch (error) {
        showStatus('❌ Erreur lors de l\'analyse du fichier TXT : ' + error.message, 'error');
        console.error(error);
    }
}

/* ========================================
   GESTION DES IMAGES - RECONNAISSANCE DE MONUMENTS
   ======================================== */

// Base de données locale des monuments reconnaissables
const monumentsDatabase = [
    {
        nom: "Tour Eiffel",
        pays: "France",
        annee: 1889,
        hauteur: 330,
        largeur: 125,
        visiteurs: 7000000,
        description: "Monument emblématique de Paris construit pour l'Exposition universelle",
        keywords: ["eiffel", "paris", "tower", "france", "iron"],
        lat: 48.8584,
        lng: 2.2945
    },
    {
        nom: "Statue de la Liberté",
        pays: "États-Unis",
        annee: 1886,
        hauteur: 93,
        largeur: 47,
        visiteurs: 4500000,
        description: "Cadeau de la France symbole de liberté à New York",
        keywords: ["liberty", "statue", "new york", "usa", "torch"],
        lat: 40.6892,
        lng: -74.0445
    },
    {
        nom: "Colisée",
        pays: "Italie",
        annee: 80,
        hauteur: 48,
        largeur: 189,
        visiteurs: 7400000,
        description: "Amphithéâtre romain ancien symbole de Rome",
        keywords: ["colosseum", "rome", "italy", "arena", "roman"],
        lat: 41.8902,
        lng: 12.4922
    },
    {
        nom: "Taj Mahal",
        pays: "Inde",
        annee: 1653,
        hauteur: 73,
        largeur: 95,
        visiteurs: 8000000,
        description: "Mausolée de marbre blanc symbole d'amour éternel",
        keywords: ["taj", "mahal", "india", "white", "marble"],
        lat: 27.1751,
        lng: 78.0421
    },
    {
        nom: "Big Ben",
        pays: "Royaume-Uni",
        annee: 1859,
        hauteur: 96,
        largeur: 15,
        visiteurs: 2000000,
        description: "Tour de l'horloge du Palais de Westminster à Londres",
        keywords: ["big ben", "london", "clock", "tower", "uk"],
        lat: 51.5007,
        lng: -0.1246
    },
    {
        nom: "Pyramide de Khéops",
        pays: "Égypte",
        annee: -2560,
        hauteur: 139,
        largeur: 230,
        visiteurs: 14700000,
        description: "Plus grande des pyramides de Gizeh merveille antique",
        keywords: ["pyramid", "egypt", "giza", "cheops", "ancient"],
        lat: 29.9792,
        lng: 31.1342
    },
    {
        nom: "Christ Rédempteur",
        pays: "Brésil",
        annee: 1931,
        hauteur: 38,
        largeur: 28,
        visiteurs: 2000000,
        description: "Statue monumentale dominant Rio de Janeiro",
        keywords: ["christ", "rio", "brazil", "redeemer", "statue"],
        lat: -22.9519,
        lng: -43.2105
    },
    {
        nom: "Machu Picchu",
        pays: "Pérou",
        annee: 1450,
        hauteur: 2430,
        largeur: 530,
        visiteurs: 1500000,
        description: "Cité inca perchée dans les Andes péruviennes",
        keywords: ["machu", "picchu", "peru", "inca", "mountain"],
        lat: -13.1631,
        lng: -72.5450
    },
    {
        nom: "Sagrada Familia",
        pays: "Espagne",
        annee: 1882,
        hauteur: 172,
        largeur: 60,
        visiteurs: 4500000,
        description: "Basilique catholique moderniste conçue par Gaudí",
        keywords: ["sagrada", "familia", "barcelona", "gaudi", "church"],
        lat: 41.4036,
        lng: 2.1744
    },
    {
        nom: "Burj Khalifa",
        pays: "Émirats arabes unis",
        annee: 2010,
        hauteur: 828,
        largeur: 250,
        visiteurs: 1870000,
        description: "Plus haute tour du monde à Dubaï",
        keywords: ["burj", "khalifa", "dubai", "tower", "skyscraper"],
        lat: 25.1972,
        lng: 55.2744
    }
];

function handleImageUpload(event) {
    const file = event.target.files[0];
    
    if (!file) {
        showStatus('Aucune image sélectionnée', 'error');
        return;
    }
    
    // Vérifier le type de fichier
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!validTypes.includes(file.type)) {
        showStatus('Format d\'image non supporté. Utilisez JPG ou PNG', 'error');
        return;
    }
    
    imageInfo.textContent = `📷 Image chargée : ${file.name}`;
    showStatus('🔍 Analyse de l\'image en cours...', 'success');
    
    // Lire l'image
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        recognizeMonument(imageData, file.name);
    };
    reader.onerror = function() {
        showStatus('Erreur lors de la lecture de l\'image', 'error');
    };
    reader.readAsDataURL(file);
}

function recognizeMonument(imageData, fileName) {
    // Afficher le modal
    imageModal.classList.remove('hidden');
    
    // Afficher l'image
    document.getElementById('previewImage').src = imageData;
    
    // SIMULATION DE RECONNAISSANCE
    // En production, ici on utiliserait une API de vision par ordinateur
    // Pour la démo, on fait une reconnaissance basée sur le nom du fichier
    
    const detectedMonumentEl = document.getElementById('detectedMonument');
    const monumentStatsEl = document.getElementById('monumentStats');
    const addBtn = document.getElementById('addToVisualizationBtn');
    
    // Analyse du nom de fichier pour simuler la reconnaissance
    detectedMonumentEl.textContent = "Analyse en cours...";
    monumentStatsEl.innerHTML = '<p style="color: #64748b;">⏳ Recherche du monument dans la base de données...</p>';
    addBtn.classList.add('hidden');
    
    // Simuler un délai de traitement
    setTimeout(() => {
        let detectedMonument = null;
        const fileNameLower = fileName.toLowerCase();
        
        // Chercher une correspondance dans la base de données
        for (const monument of monumentsDatabase) {
            for (const keyword of monument.keywords) {
                if (fileNameLower.includes(keyword)) {
                    detectedMonument = monument;
                    break;
                }
            }
            if (detectedMonument) break;
        }
        
        // Si aucune correspondance, prendre un monument au hasard (démo)
        if (!detectedMonument) {
            const randomIndex = Math.floor(Math.random() * monumentsDatabase.length);
            detectedMonument = monumentsDatabase[randomIndex];
            detectedMonumentEl.innerHTML = `${detectedMonument.nom} <span style="font-size: 0.9rem; color: #f59e0b;">(détection approximative)</span>`;
        } else {
            detectedMonumentEl.textContent = detectedMonument.nom;
        }
        
        // Afficher les statistiques
        monumentStatsEl.innerHTML = `
            <div class="stat-line">
                <strong>🏛️ Monument</strong>
                <span>${detectedMonument.nom}</span>
            </div>
            <div class="stat-line">
                <strong>🌍 Pays</strong>
                <span>${detectedMonument.pays}</span>
            </div>
            <div class="stat-line">
                <strong>📅 Année</strong>
                <span>${detectedMonument.annee < 0 ? Math.abs(detectedMonument.annee) + ' av. J-C' : detectedMonument.annee}</span>
            </div>
            <div class="stat-line">
                <strong>📏 Hauteur</strong>
                <span>${detectedMonument.hauteur}m</span>
            </div>
            <div class="stat-line">
                <strong>📐 Largeur</strong>
                <span>${detectedMonument.largeur}m</span>
            </div>
            <div class="stat-line">
                <strong>👥 Visiteurs/an</strong>
                <span>${formatNumber(detectedMonument.visiteurs)}</span>
            </div>
            <div class="stat-line" style="border: none; margin-top: 1rem; display: block; background: rgba(102, 126, 234, 0.08); padding: 1rem; border-radius: 8px;">
                <p style="color: #475569; line-height: 1.8; margin: 0; font-size: 0.95rem;">
                    <strong style="color: #667eea; font-size: 1rem;">ℹ️ Description</strong><br>
                    <span style="color: #64748b; margin-top: 0.5rem; display: block;">${detectedMonument.description}</span>
                </p>
            </div>
        `;
        
        // Afficher la carte avec la localisation
        displayMonumentMap(detectedMonument);
        
        // Afficher le bouton d'ajout
        addBtn.classList.remove('hidden');
        addBtn.onclick = () => addMonumentToData(detectedMonument);
        
    }, 1500);
}

/* ========================================
   CARTE INTERACTIVE - LOCALISATION
   ======================================== */

let monumentMap = null;

function displayMonumentMap(monument) {
    const mapContainer = document.getElementById('mapContainer');
    const mapDiv = document.getElementById('monumentMap');
    
    // Vérifier si le monument a des coordonnées
    if (!monument.lat || !monument.lng) {
        mapContainer.classList.add('hidden');
        return;
    }
    
    // Afficher le conteneur de carte
    mapContainer.classList.remove('hidden');
    
    // Détruire la carte précédente si elle existe
    if (monumentMap) {
        monumentMap.remove();
        monumentMap = null;
    }
    
    // Créer une nouvelle carte centrée sur le monument
    monumentMap = L.map('monumentMap').setView([monument.lat, monument.lng], 13);
    
    // Ajouter les tuiles OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19
    }).addTo(monumentMap);
    
    // Créer une icône personnalisée
    const monumentIcon = L.icon({
        iconUrl: 'data:image/svg+xml;base64,' + btoa(`
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="48" viewBox="0 0 32 48">
                <path fill="#4f46e5" stroke="#fff" stroke-width="2" d="M16 0C7.2 0 0 7.2 0 16c0 13 16 32 16 32s16-19 16-32C32 7.2 24.8 0 16 0zm0 22c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6z"/>
            </svg>
        `),
        iconSize: [32, 48],
        iconAnchor: [16, 48],
        popupAnchor: [0, -48]
    });
    
    // Ajouter un marqueur
    const marker = L.marker([monument.lat, monument.lng], { icon: monumentIcon }).addTo(monumentMap);
    
    // Ajouter un popup
    marker.bindPopup(`
        <div style="font-family: 'Segoe UI', sans-serif;">
            <h3 style="margin: 0 0 8px 0; color: #4f46e5; font-size: 1rem;">
                ${monument.nom}
            </h3>
            <p style="margin: 4px 0; color: #64748b; font-size: 0.9rem;">
                📍 ${monument.pays}
            </p>
            <p style="margin: 4px 0; color: #64748b; font-size: 0.85rem;">
                Lat: ${monument.lat.toFixed(4)}, Lng: ${monument.lng.toFixed(4)}
            </p>
        </div>
    `).openPopup();
    
    // Forcer le recalcul de la taille de la carte après affichage
    setTimeout(() => {
        monumentMap.invalidateSize();
    }, 100);
}

function addMonumentToData(monument) {
    // Récupérer les données existantes
    const existingData = JSON.parse(localStorage.getItem('monumentsData') || '[]');
    
    // Vérifier si le monument existe déjà
    const exists = existingData.some(m => m.nom === monument.nom);
    
    if (exists) {
        showStatus('⚠️ Ce monument existe déjà dans vos données', 'error');
        return;
    }
    
    // Ajouter le nouveau monument
    existingData.push(monument);
    localStorage.setItem('monumentsData', JSON.stringify(existingData));
    
    // Fermer le modal
    closeImageModalFunc();
    
    // Message de succès et redirection
    showStatus(`✅ ${monument.nom} ajouté ! Redirection vers les visualisations...`, 'success');
    
    setTimeout(() => {
        window.location.href = 'visualizations.html';
    }, 1500);
}

function closeImageModalFunc() {
    if (imageModal) {
        imageModal.classList.add('hidden');
    }
}

/* ========================================
   FONCTIONS UTILITAIRES
   ======================================== */

function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = `status-message ${type}`;
    statusMessage.style.display = 'block';
}

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/* ========================================
   INITIALISATION
   ======================================== */

console.log('✅ Page d\'accueil chargée');
console.log('📁 Importez un fichier ou chargez l\'exemple pour commencer');
