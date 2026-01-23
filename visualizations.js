/* ========================================
   VISUALIZATIONS.JS
   Gestion des visualisations et navigation
   ======================================== */

// Variables globales
let monumentsData = [];
let pieChartInstance = null;
let barChartInstance = null;
let pieChartOverview = null;
let barChartOverview = null;
let timelineChartInstance = null;

// Récupérer les données du localStorage
monumentsData = JSON.parse(localStorage.getItem('monumentsData') || '[]');

// Si pas de données, rediriger vers l'accueil
if (monumentsData.length === 0) {
    window.location.href = 'index.html';
}

// Éléments DOM
const navItems = document.querySelectorAll('.nav-item');
const vizViews = document.querySelectorAll('.viz-view');
const searchInput = document.getElementById('searchInput');
const countryFilter = document.getElementById('countryFilter');
const sortBy = document.getElementById('sortBy');
const barLimit = document.getElementById('barLimit');
const detailsModal = document.getElementById('detailsModal');
const closeBtn = document.querySelector('.close-btn');

/* ========================================
   NAVIGATION ENTRE LES VUES
   ======================================== */

navItems.forEach(item => {
    item.addEventListener('click', () => {
        const viewName = item.dataset.view;
        switchView(viewName);
    });
});

function switchView(viewName) {
    // Désactiver tous les items de navigation
    navItems.forEach(item => item.classList.remove('active'));
    
    // Activer l'item sélectionné
    const activeItem = document.querySelector(`[data-view="${viewName}"]`);
    if (activeItem) activeItem.classList.add('active');
    
    // Cacher toutes les vues
    vizViews.forEach(view => view.classList.remove('active'));
    
    // Afficher la vue sélectionnée
    const activeView = document.getElementById(`${viewName}-view`);
    if (activeView) {
        activeView.classList.add('active');
        
        // Charger les données spécifiques à chaque vue
        switch(viewName) {
            case 'overview':
                loadOverviewView();
                break;
            case 'pie':
                loadPieView();
                break;
            case 'bar':
                loadBarView();
                break;
            case 'table':
                loadTableView();
                break;
            case 'timeline':
                loadTimelineView();
                break;
            case 'map':
                loadMapView();
                break;
        }
    }
}

/* ========================================
   VUE D'ENSEMBLE
   ======================================== */

function loadOverviewView() {
    updateStatistics();
    createPieChartOverview();
    createBarChartOverview();
}

function updateStatistics() {
    // Nombre total de monuments
    document.getElementById('totalMonuments').textContent = monumentsData.length;
    
    // Nombre de pays
    const countries = [...new Set(monumentsData.map(m => m.pays))];
    document.getElementById('totalCountries').textContent = countries.length;
    
    // Total de visiteurs
    const totalVisitors = monumentsData.reduce((sum, m) => sum + m.visiteurs, 0);
    document.getElementById('totalVisitors').textContent = formatNumber(totalVisitors);
    
    // Monument le plus ancien
    const oldest = monumentsData.reduce((min, m) => 
        m.annee < min.annee ? m : min
    );
    document.getElementById('oldestMonument').textContent = `${oldest.nom} (${oldest.annee})`;
}

function createPieChartOverview() {
    const ctx = document.getElementById('pieChartOverview').getContext('2d');
    
    const countryCounts = {};
    monumentsData.forEach(m => {
        countryCounts[m.pays] = (countryCounts[m.pays] || 0) + 1;
    });
    
    const countries = Object.keys(countryCounts);
    const counts = Object.values(countryCounts);
    
    if (pieChartOverview) pieChartOverview.destroy();
    
    pieChartOverview = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: countries,
            datasets: [{
                data: counts,
                backgroundColor: [
                    '#4f46e5', '#10b981', '#f59e0b', '#ef4444', 
                    '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 11 }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function createBarChartOverview() {
    const ctx = document.getElementById('barChartOverview').getContext('2d');
    
    const sortedMonuments = [...monumentsData]
        .sort((a, b) => b.visiteurs - a.visiteurs)
        .slice(0, 10);
    
    const labels = sortedMonuments.map(m => m.nom);
    const visitors = sortedMonuments.map(m => m.visiteurs);
    
    if (barChartOverview) barChartOverview.destroy();
    
    barChartOverview = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Visiteurs par an',
                data: visitors,
                backgroundColor: '#4f46e5',
                borderColor: '#4338ca',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatNumber(value);
                        }
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        font: { size: 10 }
                    }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return formatNumber(context.parsed.y) + ' visiteurs/an';
                        }
                    }
                }
            }
        }
    });
}

/* ========================================
   VUE CAMEMBERT DÉTAILLÉE
   ======================================== */

function loadPieView() {
    const ctx = document.getElementById('pieChart').getContext('2d');
    
    const countryCounts = {};
    monumentsData.forEach(m => {
        countryCounts[m.pays] = (countryCounts[m.pays] || 0) + 1;
    });
    
    const countries = Object.keys(countryCounts).sort();
    const counts = countries.map(c => countryCounts[c]);
    
    if (pieChartInstance) pieChartInstance.destroy();
    
    pieChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: countries,
            datasets: [{
                data: counts,
                backgroundColor: [
                    '#4f46e5', '#10b981', '#f59e0b', '#ef4444', 
                    '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6',
                    '#f97316', '#84cc16'
                ],
                borderWidth: 3,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 20,
                        font: { size: 14 },
                        generateLabels: function(chart) {
                            const data = chart.data;
                            return data.labels.map((label, i) => {
                                const value = data.datasets[0].data[i];
                                const total = data.datasets[0].data.reduce((a, b) => a + b, 0);
                                const percentage = ((value / total) * 100).toFixed(1);
                                return {
                                    text: `${label}: ${value} (${percentage}%)`,
                                    fillStyle: data.datasets[0].backgroundColor[i],
                                    hidden: false,
                                    index: i
                                };
                            });
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} monuments (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

/* ========================================
   VUE BARRES DÉTAILLÉE
   ======================================== */

function loadBarView() {
    createBarChart();
    
    // Événement pour changer le nombre de monuments affichés
    if (barLimit) {
        barLimit.addEventListener('change', createBarChart);
    }
}

function createBarChart() {
    const ctx = document.getElementById('barChart').getContext('2d');
    const limit = barLimit.value === 'all' ? monumentsData.length : parseInt(barLimit.value);
    
    const sortedMonuments = [...monumentsData]
        .sort((a, b) => b.visiteurs - a.visiteurs)
        .slice(0, limit);
    
    const labels = sortedMonuments.map(m => m.nom);
    const visitors = sortedMonuments.map(m => m.visiteurs);
    
    if (barChartInstance) barChartInstance.destroy();
    
    barChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Nombre de visiteurs par an',
                data: visitors,
                backgroundColor: '#4f46e5',
                borderColor: '#4338ca',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatNumber(value);
                        },
                        font: { size: 12 }
                    },
                    grid: {
                        color: '#e5e7eb'
                    }
                },
                x: {
                    ticks: {
                        maxRotation: 45,
                        minRotation: 45,
                        font: { size: 11 }
                    },
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    callbacks: {
                        label: function(context) {
                            return 'Visiteurs: ' + formatNumber(context.parsed.y) + '/an';
                        }
                    }
                }
            }
        }
    });
}

/* ========================================
   VUE TABLEAU
   ======================================== */

// Variable pour stocker les données affichées actuellement dans le tableau
let currentTableData = [];

function loadTableView() {
    fillCountryFilter();
    fillTable();
    
    // Événements (éviter les doublons en les retirant d'abord)
    searchInput.removeEventListener('input', filterTable);
    countryFilter.removeEventListener('change', filterTable);
    sortBy.removeEventListener('change', sortTable);
    
    searchInput.addEventListener('input', filterTable);
    countryFilter.addEventListener('change', filterTable);
    sortBy.addEventListener('change', sortTable);
}

function fillTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    // Copier et trier les données
    currentTableData = [...monumentsData];
    
    // Appliquer le tri
    const sortValue = sortBy.value;
    currentTableData.sort((a, b) => {
        if (sortValue === 'nom' || sortValue === 'pays') {
            return a[sortValue].localeCompare(b[sortValue]);
        } else {
            return a[sortValue] - b[sortValue];
        }
    });
    
    // Créer les lignes du tableau
    currentTableData.forEach((monument, index) => {
        const row = document.createElement('tr');
        row.dataset.monumentIndex = index; // Stocker l'index dans un attribut data
        row.innerHTML = `
            <td><strong>${monument.nom}</strong></td>
            <td>${monument.pays}</td>
            <td>${monument.annee}</td>
            <td>${monument.hauteur} m</td>
            <td>${formatNumber(monument.visiteurs)}</td>
            <td>
                <button class="details-btn" data-index="${index}">
                    👁️ Voir détails
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
    
    // Ajouter événements aux boutons de détails
    document.querySelectorAll('.details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            showDetails(currentTableData[index]);
        });
    });
    
    // Appliquer les filtres existants
    filterTable();
}

function fillCountryFilter() {
    const countries = [...new Set(monumentsData.map(m => m.pays))].sort();
    const select = document.getElementById('countryFilter');
    
    select.innerHTML = '<option value="">🌍 Tous les pays</option>';
    
    countries.forEach(country => {
        const option = document.createElement('option');
        option.value = country;
        option.textContent = country;
        select.appendChild(option);
    });
}

function filterTable() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCountry = countryFilter.value;
    const rows = document.querySelectorAll('#tableBody tr');
    
    rows.forEach((row) => {
        const monumentIndex = parseInt(row.dataset.monumentIndex);
        const monument = currentTableData[monumentIndex];
        
        // Vérifier si le monument correspond aux critères de recherche
        const matchesSearch = monument.nom.toLowerCase().includes(searchTerm) || 
                             monument.pays.toLowerCase().includes(searchTerm);
        const matchesCountry = !selectedCountry || monument.pays === selectedCountry;
        
        if (matchesSearch && matchesCountry) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function sortTable() {
    fillTable();
}

/* ========================================
   VUE CHRONOLOGIE
   ======================================== */

function loadTimelineView() {
    const ctx = document.getElementById('timelineChart').getContext('2d');
    
    // Trier par année
    const sortedByYear = [...monumentsData].sort((a, b) => a.annee - b.annee);
    
    const labels = sortedByYear.map(m => m.nom);
    const years = sortedByYear.map(m => m.annee);
    const colors = sortedByYear.map(m => {
        if (m.annee < 0) return '#ef4444'; // Rouge pour avant JC
        if (m.annee < 1000) return '#f59e0b'; // Orange
        if (m.annee < 1800) return '#10b981'; // Vert
        return '#4f46e5'; // Bleu moderne
    });
    
    if (timelineChartInstance) timelineChartInstance.destroy();
    
    timelineChartInstance = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Année de construction',
                data: sortedByYear.map((m, i) => ({
                    x: m.annee,
                    y: i + 1,
                    label: m.nom
                })),
                backgroundColor: colors,
                borderColor: colors,
                borderWidth: 2,
                pointRadius: 8,
                pointHoverRadius: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Année de construction',
                        font: { size: 14, weight: 'bold' }
                    },
                    ticks: {
                        callback: function(value) {
                            return value < 0 ? `${Math.abs(value)} av. J-C` : value;
                        }
                    }
                },
                y: {
                    display: false
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const point = context.raw;
                            const year = point.x < 0 ? `${Math.abs(point.x)} av. J-C` : point.x;
                            return `${point.label} - Année: ${year}`;
                        }
                    }
                }
            }
        }
    });
}

/* ========================================
   MODAL DE DÉTAILS
   ======================================== */

function showDetails(monument) {
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = monument.nom;
    
    modalBody.innerHTML = `
        <div class="detail-item">
            <span class="detail-label">🏛️ Pays :</span>
            <span class="detail-value">${monument.pays}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">📅 Année de construction :</span>
            <span class="detail-value">${monument.annee < 0 ? Math.abs(monument.annee) + ' av. J-C' : monument.annee}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">📏 Hauteur :</span>
            <span class="detail-value">${monument.hauteur} mètres</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">📐 Largeur :</span>
            <span class="detail-value">${monument.largeur || 'N/A'} mètres</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">👥 Visiteurs par an :</span>
            <span class="detail-value">${formatNumber(monument.visiteurs)}</span>
        </div>
        <div class="detail-item">
            <span class="detail-label">ℹ️ Description :</span>
            <span class="detail-value">${monument.description || 'Aucune description disponible'}</span>
        </div>
    `;
    
    detailsModal.classList.remove('hidden');
}

function closeModal() {
    detailsModal.classList.add('hidden');
}

closeBtn.addEventListener('click', closeModal);
detailsModal.addEventListener('click', (e) => {
    if (e.target === detailsModal) closeModal();
});

/* ========================================
   FONCTIONS UTILITAIRES
   ======================================== */

function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/* ========================================
   VUE CARTE MONDIALE - GÉOLOCALISATION
   ======================================== */

let worldMapInstance = null;

// Base de données de géolocalisation pour les monuments connus
const monumentLocations = {
    "Tour Eiffel": { lat: 48.8584, lng: 2.2945 },
    "Statue de la Liberté": { lat: 40.6892, lng: -74.0445 },
    "Colisée": { lat: 41.8902, lng: 12.4922 },
    "Taj Mahal": { lat: 27.1751, lng: 78.0421 },
    "Big Ben": { lat: 51.5007, lng: -0.1246 },
    "Pyramide de Khéops": { lat: 29.9792, lng: 31.1342 },
    "Christ Rédempteur": { lat: -22.9519, lng: -43.2105 },
    "Machu Picchu": { lat: -13.1631, lng: -72.5450 },
    "Sagrada Familia": { lat: 41.4036, lng: 2.1744 },
    "Burj Khalifa": { lat: 25.1972, lng: 55.2744 },
    "Notre-Dame de Paris": { lat: 48.8530, lng: 2.3499 },
    "Arc de Triomphe": { lat: 48.8738, lng: 2.2950 },
    "Panthéon": { lat: 41.8986, lng: 12.4768 },
    "Tower Bridge": { lat: 51.5055, lng: -0.0754 },
    "Sacré-Cœur": { lat: 48.8867, lng: 2.3431 },
    "Atomium": { lat: 50.8950, lng: 4.3417 },
    "Alhambra": { lat: 37.1761, lng: -3.5881 },
    "Acropole": { lat: 37.9715, lng: 23.7267 },
    "Pont du Gard": { lat: 43.9475, lng: 4.5353 },
    "Stonehenge": { lat: 51.1789, lng: -1.8262 }
};

// Géolocalisation approximative par pays
const countryCoordinates = {
    "France": { lat: 48.8566, lng: 2.3522 },
    "Italie": { lat: 41.9028, lng: 12.4964 },
    "Espagne": { lat: 40.4168, lng: -3.7038 },
    "Allemagne": { lat: 52.5200, lng: 13.4050 },
    "Royaume-Uni": { lat: 51.5074, lng: -0.1278 },
    "Belgique": { lat: 50.8503, lng: 4.3517 },
    "Pays-Bas": { lat: 52.3676, lng: 4.9041 },
    "Grèce": { lat: 37.9838, lng: 23.7275 },
    "Portugal": { lat: 38.7223, lng: -9.1393 },
    "Autriche": { lat: 48.2082, lng: 16.3738 },
    "Suisse": { lat: 46.9480, lng: 7.4474 },
    "République tchèque": { lat: 50.0755, lng: 14.4378 },
    "États-Unis": { lat: 40.7128, lng: -74.0060 },
    "Inde": { lat: 28.6139, lng: 77.2090 },
    "Égypte": { lat: 30.0444, lng: 31.2357 },
    "Brésil": { lat: -22.9068, lng: -43.1729 },
    "Pérou": { lat: -12.0464, lng: -77.0428 },
    "Émirats arabes unis": { lat: 25.2048, lng: 55.2708 }
};

function getMonumentCoordinates(monument) {
    // Si le monument a déjà des coordonnées
    if (monument.lat && monument.lng) {
        return { lat: monument.lat, lng: monument.lng };
    }
    
    // Chercher dans la base de monuments connus
    if (monumentLocations[monument.nom]) {
        return monumentLocations[monument.nom];
    }
    
    // Chercher une correspondance partielle (ex: "Tour Eiffel (Paris)" contient "Tour Eiffel")
    for (const [name, coords] of Object.entries(monumentLocations)) {
        if (monument.nom.includes(name) || name.includes(monument.nom)) {
            return coords;
        }
    }
    
    // Utiliser les coordonnées du pays avec un léger offset aléatoire
    if (countryCoordinates[monument.pays]) {
        const countryCoords = countryCoordinates[monument.pays];
        // Ajouter un offset aléatoire pour éviter que tous les monuments du même pays soient au même endroit
        return {
            lat: countryCoords.lat + (Math.random() - 0.5) * 0.5,
            lng: countryCoords.lng + (Math.random() - 0.5) * 0.5
        };
    }
    
    // Défaut : Paris
    return { lat: 48.8566, lng: 2.3522 };
}

function loadMapView() {
    // Vérifier si Leaflet est disponible
    if (typeof L === 'undefined') {
        console.error('❌ Leaflet.js n\'est pas chargé !');
        const mapContainer = document.getElementById('worldMap');
        if (mapContainer) {
            mapContainer.innerHTML = `
                <div style="padding: 3rem; text-align: center; color: #64748b;">
                    <h3 style="color: #ef4444; margin-bottom: 1rem;">⚠️ Erreur de Chargement</h3>
                    <p>La bibliothèque Leaflet.js n'a pas pu être chargée.</p>
                    <p>Vérifiez votre connexion internet et rechargez la page.</p>
                </div>
            `;
        }
        return;
    }
    
    console.log('🗺️ Chargement de la carte mondiale...');
    console.log(`📊 ${monumentsData.length} monuments à géolocaliser`);
    
    const mapContainer = document.getElementById('worldMap');
    if (!mapContainer) {
        console.error('❌ Conteneur #worldMap introuvable !');
        return;
    }
    
    // Vider le conteneur
    mapContainer.innerHTML = '';
    
    // Détruire la carte existante
    if (worldMapInstance) {
        try {
            worldMapInstance.remove();
        } catch (e) {
            console.warn('Erreur lors de la destruction de la carte:', e);
        }
        worldMapInstance = null;
    }
    
    // Attendre que le conteneur soit visible
    setTimeout(() => {
        try {
            console.log('📍 Création de la carte Leaflet...');
            
            // Créer la carte centrée sur l'Europe
            worldMapInstance = L.map('worldMap', {
                center: [50, 10],
                zoom: 4,
                scrollWheelZoom: true,
                zoomControl: true
            });
            
            console.log('✅ Instance carte créée');
            
            // Ajouter les tuiles OpenStreetMap
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
                maxZoom: 19,
                minZoom: 2
            }).addTo(worldMapInstance);
            
            console.log('✅ Tuiles OSM ajoutées');
            
            // Compter les monuments géolocalisés
            let geolocatedCount = 0;
            const bounds = [];
            
            console.log('📍 Ajout des marqueurs...');
            
            // Ajouter un marqueur pour chaque monument
            monumentsData.forEach((monument, index) => {
                const coords = getMonumentCoordinates(monument);
                
                if (coords) {
                    geolocatedCount++;
                    bounds.push([coords.lat, coords.lng]);
                    
                    console.log(`  → ${monument.nom}: [${coords.lat}, ${coords.lng}]`);
                    
                    // Créer une icône personnalisée avec emoji
                    const monumentIcon = L.divIcon({
                        html: `<div style="font-size: 28px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">📍</div>`,
                        className: 'monument-marker',
                        iconSize: [32, 32],
                        iconAnchor: [16, 32],
                        popupAnchor: [0, -32]
                    });
                    
                    // Créer le marqueur
                    const marker = L.marker([coords.lat, coords.lng], { icon: monumentIcon }).addTo(worldMapInstance);
                    
                    // Créer le popup
                    const popupContent = `
                        <div class="monument-popup">
                            <h3>${monument.nom}</h3>
                            <div class="popup-info">
                                <p><strong>🌍 Pays</strong><span>${monument.pays}</span></p>
                                <p><strong>📅 Année</strong><span>${monument.annee < 0 ? Math.abs(monument.annee) + ' av. J-C' : monument.annee}</span></p>
                                <p><strong>📏 Hauteur</strong><span>${monument.hauteur}m</span></p>
                                <p><strong>👥 Visiteurs</strong><span>${formatNumber(monument.visiteurs)}/an</span></p>
                            </div>
                        </div>
                    `;
                    
                    marker.bindPopup(popupContent);
                }
            });
            
            // Mettre à jour le compteur
            document.getElementById('mapMonumentCount').textContent = geolocatedCount;
            
            console.log(`✅ ${geolocatedCount} monuments géolocalisés et ajoutés`);
            
            // Ajuster la vue pour montrer tous les marqueurs
            if (bounds.length > 0) {
                worldMapInstance.fitBounds(bounds, { padding: [50, 50] });
                console.log('✅ Vue ajustée pour montrer tous les monuments');
            }
            
            // Forcer le recalcul de la taille
            setTimeout(() => {
                worldMapInstance.invalidateSize();
                console.log('✅ Taille de la carte recalculée');
            }, 200);
            
            console.log('🎉 Carte mondiale chargée avec succès !');
            
        } catch (error) {
            console.error('❌ Erreur lors de la création de la carte:', error);
            const mapContainer = document.getElementById('worldMap');
            if (mapContainer) {
                mapContainer.innerHTML = `
                    <div style="padding: 3rem; text-align: center; color: #64748b;">
                        <h3 style="color: #ef4444; margin-bottom: 1rem;">⚠️ Erreur</h3>
                        <p><strong>Message:</strong> ${error.message}</p>
                        <p>Rechargez la page pour réessayer.</p>
                        <button onclick="location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer;">
                            🔄 Recharger
                        </button>
                    </div>
                `;
            }
        }
    }, 500);
}

/* ========================================
   INITIALISATION
   ======================================== */

// Charger la vue d'ensemble au démarrage
loadOverviewView();

console.log('✅ Application de visualisation chargée');
console.log(`📊 ${monumentsData.length} monuments chargés`);
