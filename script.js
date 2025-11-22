// Star Wars API Catalog - JavaScript functionality
class StarWarsCatalog {
    constructor() {
        this.apiBaseUrl = 'https://swapi.dev/api';
        this.currentResults = [];
        this.currentPage = 1;
        this.totalPages = 1;
        this.resultsPerPage = 9;
        
        // Initialize the application
        this.init();
    }
    
    init() {
        // Set up event listeners
        document.getElementById('searchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.searchCharacters();
        });
        
        // Load initial characters
        this.loadInitialCharacters();
    }
    
    // Load initial characters on page load
    async loadInitialCharacters() {
        this.showLoading();
        try {
            const response = await fetch(`${this.apiBaseUrl}/people/`);
            const data = await response.json();
            
            this.currentResults = data.results;
            this.totalPages = Math.ceil(data.count / this.resultsPerPage);
            this.displayCharacters(this.currentResults.slice(0, this.resultsPerPage));
            this.createPagination();
        } catch (error) {
            console.error('Error loading initial characters:', error);
            this.showError('Error al cargar los personajes iniciales');
        } finally {
            this.hideLoading();
        }
    }
    
    // Search for characters
    async searchCharacters() {
        const searchTerm = document.getElementById('searchInput').value.trim();
        
        if (!searchTerm) {
            this.loadInitialCharacters();
            return;
        }
        
        this.showLoading();
        try {
            const response = await fetch(`${this.apiBaseUrl}/people/?search=${encodeURIComponent(searchTerm)}`);
            const data = await response.json();
            
            this.currentResults = data.results;
            this.totalPages = Math.ceil(data.count / this.resultsPerPage);
            this.currentPage = 1;
            
            if (data.results.length > 0) {
                this.displayCharacters(this.currentResults.slice(0, this.resultsPerPage));
            } else {
                this.displayNoResults();
            }
            
            this.createPagination();
        } catch (error) {
            console.error('Error searching characters:', error);
            this.showError('Error al buscar personajes');
        } finally {
            this.hideLoading();
        }
    }
    
    // Display characters in the results container
    displayCharacters(characters) {
        const container = document.getElementById('resultsContainer');
        
        if (characters.length === 0) {
            this.displayNoResults();
            return;
        }
        
        let html = '<div class="row g-4">';
        
        characters.forEach(character => {
            const homeworld = character.homeworld ? 'Mundo natal desconocido' : 'Mundo natal desconocido';
            const characterIcon = this.getCharacterIcon(character.name);
            
            html += `
            <div class="col-lg-4 col-md-6 col-sm-12 fade-in">
                <div class="card character-card h-100" onclick="catalog.showCharacterDetail('${character.url}')">
                    <div class="card-img-top">
                        <i class="${characterIcon}"></i>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${this.escapeHtml(character.name)}</h5>
                        <p class="card-text">
                            <strong>Género:</strong> ${this.escapeHtml(character.gender)}<br>
                            <strong>Altura:</strong> ${this.escapeHtml(character.height)} cm<br>
                            <strong>Peso:</strong> ${this.escapeHtml(character.mass)} kg<br>
                            <strong>Año de nacimiento:</strong> ${this.escapeHtml(character.birth_year)}
                        </p>
                    </div>
                </div>
            </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    // Display no results message
    displayNoResults() {
        const container = document.getElementById('resultsContainer');
        container.innerHTML = `
        <div class="no-results">
            <i class="fas fa-search"></i>
            <h3>No se encontraron personajes</h3>
            <p>Intenta con otro nombre o verifica la ortografía</p>
        </div>
        `;
    }
    
    // Show character detail modal
    async showCharacterDetail(url) {
        this.showLoading();
        try {
            const response = await fetch(url);
            const character = await response.json();
            
            // Get homeworld details
            let homeworld = 'Desconocido';
            if (character.homeworld) {
                const homeworldResponse = await fetch(character.homeworld);
                const homeworldData = await homeworldResponse.json();
                homeworld = homeworldData.name;
            }
            
            // Get film titles
            const films = [];
            for (const filmUrl of character.films) {
                const filmResponse = await fetch(filmUrl);
                const filmData = await filmResponse.json();
                films.push(filmData.title);
            }
            
            // Get species
            let species = 'Humano';
            if (character.species && character.species.length > 0) {
                const speciesResponse = await fetch(character.species[0]);
                const speciesData = await speciesResponse.json();
                species = speciesData.name;
            }
            
            // Get starship names
            const starships = [];
            for (const starshipUrl of character.starships) {
                const starshipResponse = await fetch(starshipUrl);
                const starshipData = await starshipResponse.json();
                starships.push(starshipData.name);
            }
            
            // Get vehicle names
            const vehicles = [];
            for (const vehicleUrl of character.vehicles) {
                const vehicleResponse = await fetch(vehicleUrl);
                const vehicleData = await vehicleResponse.json();
                vehicles.push(vehicleData.name);
            }
            
            let html = `
            <div class="container-fluid">
                <div class="row">
                    <div class="col-md-4">
                        <div class="character-detail-card text-center">
                            <i class="${this.getCharacterIcon(character.name)}" style="font-size: 6rem; margin-bottom: 20px;"></i>
                            <h3 class="text-warning">${this.escapeHtml(character.name)}</h3>
                            <p class="text-muted">ID: ${this.extractIdFromUrl(character.url)}</p>
                        </div>
                        
                        <div class="character-detail-card">
                            <h5 class="text-warning mb-3">Información Básica</h5>
                            <p><span class="stat-label">Altura:</span> ${this.escapeHtml(character.height)} cm</p>
                            <p><span class="stat-label">Peso:</span> ${this.escapeHtml(character.mass)} kg</p>
                            <p><span class="stat-label">Color de ojos:</span> ${this.escapeHtml(character.eye_color)}</p>
                            <p><span class="stat-label">Color de cabello:</span> ${this.escapeHtml(character.hair_color)}</p>
                            <p><span class="stat-label">Color de piel:</span> ${this.escapeHtml(character.skin_color)}</p>
                            <p><span class="stat-label">Género:</span> ${this.escapeHtml(character.gender)}</p>
                            <p><span class="stat-label">Año de nacimiento:</span> ${this.escapeHtml(character.birth_year)}</p>
                            <p><span class="stat-label">Mundo natal:</span> ${this.escapeHtml(homeworld)}</p>
                            <p><span class="stat-label">Especie:</span> ${this.escapeHtml(species)}</p>
                        </div>
                    </div>
                    
                    <div class="col-md-8">
                        <div class="character-detail-card">
                            <h5 class="text-warning mb-3">Películas</h5>
                            ${films.length > 0 ? 
                                `<ul class="list-unstyled">${films.map(film => `<li><i class="fas fa-film text-warning"></i> ${this.escapeHtml(film)}</li>`).join('')}</ul>` : 
                                '<p>No aparece en películas conocidas</p>'
                            }
                        </div>
                        
                        <div class="character-detail-card">
                            <h5 class="text-warning mb-3">Naves Estelares</h5>
                            ${starships.length > 0 ? 
                                `<ul class="list-unstyled">${starships.map(starship => `<li><i class="fas fa-star"></i> ${this.escapeHtml(starship)}</li>`).join('')}</ul>` : 
                                '<p>No se conocen naves estelares asociadas</p>'
                            }
                        </div>
                        
                        <div class="character-detail-card">
                            <h5 class="text-warning mb-3">Vehículos</h5>
                            ${vehicles.length > 0 ? 
                                `<ul class="list-unstyled">${vehicles.map(vehicle => `<li><i class="fas fa-rocket"></i> ${this.escapeHtml(vehicle)}</li>`).join('')}</ul>` : 
                                '<p>No se conocen vehículos asociados</p>'
                            }
                        </div>
                    </div>
                </div>
            </div>
            `;
            
            document.getElementById('characterModalBody').innerHTML = html;
            document.getElementById('characterModalLabel').textContent = character.name;
            
            // Show the modal
            const modal = new bootstrap.Modal(document.getElementById('characterModal'));
            modal.show();
            
        } catch (error) {
            console.error('Error loading character details:', error);
            this.showError('Error al cargar los detalles del personaje');
        } finally {
            this.hideLoading();
        }
    }
    
    // Create pagination controls
    createPagination() {
        const container = document.getElementById('paginationContainer');
        
        if (this.totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let html = '<nav><ul class="pagination">';
        
        // Previous button
        html += `<li class="page-item ${this.currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="catalog.changePage(${this.currentPage - 1})">Anterior</a>
        </li>`;
        
        // Page numbers
        for (let i = 1; i <= this.totalPages; i++) {
            if (i === 1 || i === this.totalPages || (i >= this.currentPage - 1 && i <= this.currentPage + 1)) {
                html += `<li class="page-item ${i === this.currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="catalog.changePage(${i})">${i}</a>
                </li>`;
            } else if (i === this.currentPage - 2 || i === this.currentPage + 2) {
                html += '<li class="page-item disabled"><span class="page-link">...</span></li>';
            }
        }
        
        // Next button
        html += `<li class="page-item ${this.currentPage === this.totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" onclick="catalog.changePage(${this.currentPage + 1})">Siguiente</a>
        </li>`;
        
        html += '</ul></nav>';
        container.innerHTML = html;
    }
    
    // Change page for pagination
    changePage(pageNumber) {
        if (pageNumber < 1 || pageNumber > this.totalPages || pageNumber === this.currentPage) {
            return;
        }
        
        this.currentPage = pageNumber;
        
        const start = (pageNumber - 1) * this.resultsPerPage;
        const end = start + this.resultsPerPage;
        const pageResults = this.currentResults.slice(start, end);
        
        this.displayCharacters(pageResults);
        this.createPagination();
        
        // Scroll to top of results
        document.getElementById('resultsContainer').scrollIntoView({ behavior: 'smooth' });
    }
    
    // Show loading indicator
    showLoading() {
        document.getElementById('loadingIndicator').classList.remove('d-none');
    }
    
    // Hide loading indicator
    hideLoading() {
        document.getElementById('loadingIndicator').classList.add('d-none');
    }
    
    // Show error message
    showError(message) {
        const container = document.getElementById('resultsContainer');
        container.innerHTML = `
        <div class="alert alert-danger" role="alert">
            <i class="fas fa-exclamation-triangle"></i> ${message}
        </div>
        `;
    }
    
    // Get character icon based on name
    getCharacterIcon(name) {
        const lowerName = name.toLowerCase();
        
        if (lowerName.includes('skywalker') || lowerName.includes('luke') || lowerName.includes('anakin')) {
            return 'fas fa-jedi';
        } else if (lowerName.includes('vader') || lowerName.includes('sith') || lowerName.includes('darth')) {
            return 'fas fa-dragon';
        } else if (lowerName.includes('leia') || lowerName.includes('organa')) {
            return 'fas fa-crown';
        } else if (lowerName.includes('han') || lowerName.includes('solo')) {
            return 'fas fa-gun';
        } else if (lowerName.includes('obi') || lowerName.includes('kenobi')) {
            return 'fas fa-wand-magic-sparkles';
        } else if (lowerName.includes('yoda')) {
            return 'fas fa-leaf';
        } else if (lowerName.includes('chewbacca')) {
            return 'fas fa-paw';
        } else if (lowerName.includes('c-3po') || lowerName.includes('threepio')) {
            return 'fas fa-robot';
        } else if (lowerName.includes('r2') || lowerName.includes('d2')) {
            return 'fas fa-compact-disc';
        } else if (lowerName.includes('ackbar') || lowerName.includes('mon') || lowerName.includes('calamari')) {
            return 'fas fa-fish';
        } else {
            return 'fas fa-user-astronaut';
        }
    }
    
    // Extract ID from URL
    extractIdFromUrl(url) {
        const parts = url.split('/');
        return parts[parts.length - 2];
    }
    
    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Initialize the catalog when the page loads
let catalog;

document.addEventListener('DOMContentLoaded', function() {
    catalog = new StarWarsCatalog();
});