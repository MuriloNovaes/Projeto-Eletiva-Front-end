// Variáveis globais
let currentPage = 1;
let allCharacters = [];
let filteredCharacters = [];

// Elementos do DOM
const cardsContainer = document.getElementById('cardsContainer');
const loadCharactersBtn = document.getElementById('loadCharacters');
const loadMoreBtn = document.getElementById('loadMore');
const resetBtn = document.getElementById('reset');
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');

// Função para mostrar/ocultar loading
function toggleLoading(show) {
    loadingElement.style.display = show ? 'block' : 'none';
}

// Função para mostrar/ocultar erro
function toggleError(show, message = '') {
    if (show) {
        errorElement.textContent = message || 'Ocorreu um erro ao carregar os dados. Tente novamente.';
        errorElement.style.display = 'block';
    } else {
        errorElement.style.display = 'none';
    }
}

// Função para buscar personagens da API
async function fetchCharacters(page = 1, search = '') {
    toggleLoading(true);
    toggleError(false);
    
    try {
        let url = `https://rickandmortyapi.com/api/character/?page=${page}`;
        if (search) {
            url += `&name=${encodeURIComponent(search)}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Erro ao carregar personagens');
        }
        
        const data = await response.json();
        toggleLoading(false);
        return data;
    } catch (error) {
        toggleLoading(false);
        toggleError(true, error.message);
        return null;
    }
}

// Função para criar um card de personagem
function createCharacterCard(character) {
    const card = document.createElement('div');
    card.className = 'card';
    
    // Determinar a classe do status
    let statusClass = 'status-unknown';
    if (character.status === 'Alive') statusClass = 'status-alive';
    if (character.status === 'Dead') statusClass = 'status-dead';
    
    card.innerHTML = `
        <img src="${character.image}" alt="${character.name}" class="card-image">
        <div class="card-content">
            <h2 class="card-name">${character.name}</h2>
            <div class="card-info">
                <span>Status:</span> 
                <div class="status-indicator ${statusClass}"></div>
                ${character.status}
            </div>
            <div class="card-info">
                <span>Espécie:</span> ${character.species}
            </div>
            <div class="card-info">
                <span>Gênero:</span> ${character.gender}
            </div>
            <div class="card-info">
                <span>Origem:</span> ${character.origin.name}
            </div>
            <div class="card-info">
                <span>Localização:</span> ${character.location.name}
            </div>
        </div>
    `;
    
    return card;
}

// Função para renderizar os cards na página
function renderCharacters(characters) {
    // Limpar o container se estiver carregando a primeira página
    if (currentPage === 1) {
        cardsContainer.innerHTML = '';
    }
    
    // Criar e adicionar cards para cada personagem
    characters.forEach(character => {
        const card = createCharacterCard(character);
        cardsContainer.appendChild(card);
    });
}

// Função para carregar e exibir personagens
async function loadCharacters(reset = true) {
    if (reset) {
        currentPage = 1;
        allCharacters = [];
    }
    
    const data = await fetchCharacters(currentPage);
    
    if (data && data.results) {
        if (reset) {
            allCharacters = data.results;
        } else {
            allCharacters = [...allCharacters, ...data.results];
        }
        
        filteredCharacters = [...allCharacters];
        renderCharacters(filteredCharacters);
        
        // Verificar se há mais páginas
        if (data.info.next) {
            loadMoreBtn.style.display = 'block';
        } else {
            loadMoreBtn.style.display = 'none';
        }
    }
}

// Função para buscar personagens por nome
async function searchCharacters() {
    const searchTerm = searchInput.value.trim();
    
    if (!searchTerm) {
        // Se a busca estiver vazia, mostrar todos os personagens
        filteredCharacters = [...allCharacters];
        renderCharacters(filteredCharacters);
        return;
    }
    
    toggleLoading(true);
    
    const data = await fetchCharacters(1, searchTerm);
    
    if (data && data.results) {
        filteredCharacters = data.results;
        renderCharacters(filteredCharacters);
        loadMoreBtn.style.display = 'none'; // Não carregar mais em buscas
    } else {
        // Nenhum resultado encontrado
        cardsContainer.innerHTML = '<p class="error">Nenhum personagem encontrado com esse nome.</p>';
        loadMoreBtn.style.display = 'none';
    }
    
    toggleLoading(false);
}

// Função para limpar os resultados
function resetResults() {
    currentPage = 1;
    allCharacters = [];
    filteredCharacters = [];
    cardsContainer.innerHTML = '';
    searchInput.value = '';
    loadMoreBtn.style.display = 'none';
}

// Event Listeners
loadCharactersBtn.addEventListener('click', () => loadCharacters(true));
loadMoreBtn.addEventListener('click', () => {
    currentPage++;
    loadCharacters(false);
});
resetBtn.addEventListener('click', resetResults);
searchButton.addEventListener('click', searchCharacters);

// Buscar ao pressionar Enter no campo de busca
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchCharacters();
    }
});

// Carregar alguns personagens iniciais ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
    loadCharacters(true);
});