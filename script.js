        const API_KEY = '1ec03c6a559f474cb97583fa64139915';
        const BASE_URL = 'https://api.rawg.io/api';

        let currentPage = 1;
        let currentSearch = '';
        let currentGenre = '';
        let currentPlatform = '';

        document.addEventListener('DOMContentLoaded', function() {
            loadGames('popular');
            loadGenres();
            loadPlatforms();
        });

        async function loadGenres() {
            try {
                const response = await fetch(`${BASE_URL}/genres?key=${API_KEY}`);
                const data = await response.json();
                
                const genreSelect = document.getElementById('genreSelect');
                data.results.forEach(genre => {
                    const option = document.createElement('option');
                    option.value = genre.id;
                    option.textContent = genre.name;
                    genreSelect.appendChild(option);
                });
            } catch (error) {
                console.error('Ошибка:', error);
            }
        }

        async function loadPlatforms() {
            try {
                const response = await fetch(`${BASE_URL}/platforms?key=${API_KEY}`);
                const data = await response.json();
                
                const platformSelect = document.getElementById('platformSelect');
                data.results.forEach(platform => {
                    const option = document.createElement('option');
                    option.value = platform.id;
                    option.textContent = platform.name;
                    platformSelect.appendChild(option);
                });
            } catch (error) {
                console.error('Ошибка:', error);
            }
        }

        async function loadGames(type = 'popular', page = 1) {
            const container = document.getElementById('gamesContainer');
            container.innerHTML = '<div class="loading">Loading games...</div>';

            let url = '';

            switch(type) {
                case 'popular':
                    url = `${BASE_URL}/games?key=${API_KEY}&page=${page}&page_size=12&ordering=-added`;
                    break;
                case 'new':
                    url = `${BASE_URL}/games?key=${API_KEY}&page=${page}&page_size=12&ordering=-released`;
                    break;
                case 'top':
                    url = `${BASE_URL}/games?key=${API_KEY}&page=${page}&page_size=12&ordering=-rating`;
                    break;
                default:
                    url = `${BASE_URL}/games?key=${API_KEY}&page=${page}&page_size=12`;
            }

            // Фильтрация
            if (currentSearch) {
                url += `&search=${encodeURIComponent(currentSearch)}`;
            }
            if (currentGenre) {
                url += `&genres=${currentGenre}`;
            }
            if (currentPlatform) {
                url += `&platforms=${currentPlatform}`;
            }

            try {
                const response = await fetch(url);
                if (!response.ok) throw new Error('Error');
                
                const data = await response.json();
                displayGames(data.results);
                setupPagination(data);
                
            } catch (error) {
                console.error('Ошибка:', error);
            }
        }

        function displayGames(games) {
            const container = document.getElementById('gamesContainer');
            
            if (!games || games.length === 0) {
                container.innerHTML = '<div class="loading">Games not found</div>';
                return;
            }

            container.innerHTML = games.map(game => `
                <div class="game-card" onclick="openGameDetail(${game.id})">
                    <div class="game-image" style="background-image: url('${game.background_image || ''}')">
                        ${!game.background_image ? '' : ''}
                    </div>
                    <div class="game-info">
                        <h3 class="game-title">${game.name}</h3>
                        <div class="game-genre">${game.genres?.map(g => g.name).join(', ') || ' '}</div>
                        <div class="game-meta">
                            <span>Rating ${game.rating || 'N/A'}/5</span>
                            <span>${game.released || 'Release date is not avaliable'}</span>
                        </div>
                        <div class="platforms">
                            ${game.platforms?.slice(0, 3).map(p => 
                                `<span class="platform-tag">${p.platform.name}</span>`
                            ).join('') || ''}
                        </div>
                    </div>
                </div>
            `).join('');
        }

        function setupPagination(data) {
            const pagination = document.getElementById('pagination');
            
            if (!data.previous && !data.next) {
                pagination.innerHTML = '';
                return;
            }

            pagination.innerHTML = `
                <button onclick="changePage(${currentPage - 1})" ${!data.previous ? 'disabled' : ''}>
                    Back
                </button>
                <span style="padding: 10px 20px;">Page ${currentPage}</span>
                <button onclick="changePage(${currentPage + 1})" ${!data.next ? 'disabled' : ''}>
                    Forward
                </button>
            `;
        }

        function changePage(page) {
            currentPage = page;
            loadGames('search', page);
        }

        function searchGames() {
            currentSearch = document.getElementById('searchInput').value;
            currentGenre = document.getElementById('genreSelect').value;
            currentPlatform = document.getElementById('platformSelect').value;
            currentPage = 1;
            
            loadGames('search', 1);
        }
        //поиск при наборе
        document.getElementById('searchInput').addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchGames();
            }
        });

        async function openGameDetail(gameId) {
            const modal = document.getElementById('gameModal');
            const modalContent = document.getElementById('modalContent');

            modalContent.innerHTML = '<div class="loading">Loading data...</div>';
            modal.style.display = 'block';

            try {
                const response = await fetch(`${BASE_URL}/games/${gameId}?key=${API_KEY}`);
                if (!response.ok) throw new Error('Error');
                
                const game = await response.json();

                modalContent.innerHTML = `
                    <div class="game-detail">
                        <div class="detail-image" style="background-image: url('${game.background_image || ''}')">
                            ${!game.background_image ? 'Image not found' : ''}
                        </div>
                        <div class="detail-info">
                            <h2>${game.name}</h2>
                            <p class="game-description">${game.description_raw || 'There is no description'}</p>
                            
                            <div class="detail-meta">
                                <div class="meta-item">
                                    <div class="meta-label">Rating</div>
                                    <div class="meta-value"> ${game.rating || 'N/A'}/5 (${game.ratings_count || 0} reviews)</div>
                                </div>
                                <div class="meta-item">
                                    <div class="meta-label">Release date</div>
                                    <div class="meta-value">${game.released || 'Release date is not aavaliable'}</div>
                                </div>
                                <div class="meta-item">
                                    <div class="meta-label">Developer</div>
                                    <div class="meta-value">${game.developers?.[0]?.name || 'Developer is not avaliable'}</div>
                                </div>
                                <div class="meta-item">
                                    <div class="meta-label">Publisher</div>
                                    <div class="meta-value">${game.publishers?.[0]?.name || 'Publisher is not avaliable'}</div>
                                </div>
                                <div class="meta-item">
                                    <div class="meta-label">Genre</div>
                                    <div class="meta-value">${game.genres?.map(g => g.name).join(', ') || 'Genre is not avaliable'}</div>
                                </div>
                                <div class="meta-item">
                                    <div class="meta-label">Platforms</div>
                                    <div class="meta-value">${game.platforms?.map(p => p.platform.name).join(', ') || 'Platforms is not avaliable'}</div>
                                </div>
                            </div>

                            ${game.website ? `
                                <div style="margin-top: 20px;">
                                    <a href="${game.website}" target="_blank" style="color: #ff6b6b; text-decoration: none;">
                                        Oficial page
                                    </a>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;

            } catch (error) {
                console.error('Error while loading:', error);
                modalContent.innerHTML = '<div class="error">Error</div>';
            }
        }

        function closeModal() {
            document.getElementById('gameModal').style.display = 'none';
        }

        window.onclick = function(event) {
            const modal = document.getElementById('gameModal');
            if (event.target === modal) {
                closeModal();
            }
        }