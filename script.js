const API_BASE_URL = "https://pokeapi.co/api/v2/pokemon";
const PAGE_SIZE = 12;

const pokemonGridElement = document.getElementById("pokemonGrid");
const statusMessageElement = document.getElementById("statusMessage");
const searchInputElement = document.getElementById("searchInput");
const searchButtonElement = document.getElementById("searchButton");
const loadMoreButtonElement = document.getElementById("loadMoreButton");

let offset = 0;
let isLoading = false;
let isSearchMode = false;

function setStatus(message) {
  statusMessageElement.textContent = message;
}

function createTypeBadges(types) {
  return types
    .map((entry) => `<span class="badge">${entry.type.name}</span>`)
    .join("");
}

function getPokemonImage(sprites) {
  return (
    sprites.other?.["official-artwork"]?.front_default ||
    sprites.front_default ||
    ""
  );
}

function renderPokemonCard(pokemon) {
  const imageUrl = getPokemonImage(pokemon.sprites);
  const card = document.createElement("article");
  card.className = "card";
  card.innerHTML = `
    <img src="${imageUrl}" alt="Imagem do pokemon ${pokemon.name}" loading="lazy" />
    <h2>${pokemon.name}</h2>
    <p class="meta">ID: #${String(pokemon.id).padStart(3, "0")}</p>
    <p class="meta">Altura: ${pokemon.height / 10} m | Peso: ${pokemon.weight / 10} kg</p>
    <div class="types">${createTypeBadges(pokemon.types)}</div>
  `;
  pokemonGridElement.appendChild(card);
}

async function fetchPokemonByUrl(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Nao foi possivel carregar dados do pokemon.");
  }
  return response.json();
}

async function fetchPokemonByTerm(term) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(term)}`);
  if (!response.ok) {
    throw new Error("Pokemon nao encontrado.");
  }
  return response.json();
}

async function loadPokemonPage() {
  if (isLoading || isSearchMode) {
    return;
  }

  isLoading = true;
  setStatus("Carregando pokemons...");

  try {
    const response = await fetch(`${API_BASE_URL}?limit=${PAGE_SIZE}&offset=${offset}`);
    if (!response.ok) {
      throw new Error("Falha ao carregar lista de pokemons.");
    }

    const listData = await response.json();
    const pokemonDetails = await Promise.all(listData.results.map((entry) => fetchPokemonByUrl(entry.url)));

    pokemonDetails.forEach(renderPokemonCard);
    offset += PAGE_SIZE;
    setStatus(`${pokemonGridElement.children.length} pokemons carregados.`);
  } catch (error) {
    setStatus(error.message);
  } finally {
    isLoading = false;
  }
}

async function searchPokemon() {
  const term = searchInputElement.value.trim().toLowerCase();

  if (!term) {
    isSearchMode = false;
    pokemonGridElement.innerHTML = "";
    offset = 0;
    await loadPokemonPage();
    return;
  }

  isSearchMode = true;
  isLoading = true;
  pokemonGridElement.innerHTML = "";
  setStatus("Buscando pokemon...");

  try {
    const pokemon = await fetchPokemonByTerm(term);
    renderPokemonCard(pokemon);
    setStatus("Resultado encontrado.");
  } catch (error) {
    setStatus(error.message);
  } finally {
    isLoading = false;
  }
}

searchButtonElement.addEventListener("click", () => {
  searchPokemon();
});

searchInputElement.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchPokemon();
  }
});

loadMoreButtonElement.addEventListener("click", () => {
  loadPokemonPage();
});

loadPokemonPage();
