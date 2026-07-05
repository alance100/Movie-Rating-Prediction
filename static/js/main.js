document.addEventListener('DOMContentLoaded', () => {
    // Autocomplete drop-down helper
    function bindAutocomplete(inputId, suggestionsId, dataList) {
        const input = document.getElementById(inputId);
        const container = document.getElementById(suggestionsId);

        const showSuggestions = (val) => {
            container.innerHTML = '';
            const query = val.trim().toLowerCase();
            if (!query) {
                container.style.display = 'none';
                return;
            }
            // Filter dataList for matching substrings
            const filtered = dataList.filter(item => item.toLowerCase().includes(query)).slice(0, 8);
            if (!filtered.length) {
                container.style.display = 'none';
                return;
            }
            container.style.display = 'block';
            filtered.forEach(item => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.textContent = item;
                div.addEventListener('click', () => {
                    input.value = item;
                    container.style.display = 'none';
                });
                container.appendChild(div);
            });
        };

        input.addEventListener('input', (e) => showSuggestions(e.target.value));
        input.addEventListener('focus', (e) => showSuggestions(e.target.value));
        
        document.addEventListener('click', (e) => {
            if (e.target !== input && e.target !== container) {
                container.style.display = 'none';
            }
        });
    }

    // Bind drop-down search lists
    bindAutocomplete('genre-input', 'genre-suggestions', genres);
    bindAutocomplete('director-input', 'director-suggestions', directors);
    bindAutocomplete('actor1-input', 'actor1-suggestions', actors);
    bindAutocomplete('actor2-input', 'actor2-suggestions', actors);
    bindAutocomplete('actor3-input', 'actor3-suggestions', actors);

    // Predict form submission
    const form = document.getElementById('prediction-form');
    const submitBtn = document.getElementById('submit-btn');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        submitBtn.disabled = true;
        submitBtn.textContent = 'Predicting...';
        
        try {
            const res = await fetch('/api/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    'Genre': document.getElementById('genre-input').value,
                    'Director': document.getElementById('director-input').value,
                    'Actor 1': document.getElementById('actor1-input').value,
                    'Actor 2': document.getElementById('actor2-input').value,
                    'Actor 3': document.getElementById('actor3-input').value,
                    'Year': parseInt(document.getElementById('year-input').value),
                    'Duration': parseInt(document.getElementById('duration-input').value),
                    'Votes': parseInt(document.getElementById('votes-input').value)
                })
            });

            if (!res.ok) throw new Error('Prediction failed');
            const data = await res.json();
            
            document.getElementById('results-placeholder').classList.add('hidden');
            document.getElementById('results-content').classList.remove('hidden');
            
            const rating = data.rating;
            document.getElementById('rating-value').textContent = rating.toFixed(1);
            document.getElementById('gauge-fill').style.strokeDashoffset = 251.2 - (251.2 * rating) / 10;
            
            const verdict = rating >= 7.5 ? ['verdict-excellent', 'Hit / Excellent', 'Excellent creative combination! Consistently highly rated.'] :
                            rating >= 6.0 ? ['verdict-good', 'Above Average', 'Solid rating alignment with positive audience reception.'] :
                            rating >= 4.5 ? ['verdict-average', 'Average / Mixed', 'Moderate prediction alignment. Usually yields mixed reviews.'] :
                                            ['verdict-poor', 'Below Average', 'Low prediction rating. Historical metrics suggest lower reviews.'];
            
            const elVerdict = document.getElementById('rating-verdict');
            elVerdict.className = `rating-verdict ${verdict[0]}`;
            elVerdict.textContent = verdict[1];
            document.getElementById('verdict-explanation').textContent = verdict[2];

            document.getElementById('similar-movies-list').innerHTML = data.similar_movies.length ? 
                data.similar_movies.map(m => `
                    <div class="movie-match-card">
                        <div class="movie-match-info">
                            <span class="movie-match-title" title="${m.Name}">${m.Name} (${m.Year})</span>
                            <span class="movie-match-meta">Dir: ${m.Director} | ${m.Genre}</span>
                        </div>
                        <div class="movie-match-rating">⭐ ${m.Rating.toFixed(1)}</div>
                    </div>
                `).join('') : '<p style="font-size: 0.85rem; color: var(--text-secondary);">No similar films found.</p>';
                
            if (window.innerWidth <= 900) {
                document.getElementById('results-panel').scrollIntoView({ behavior: 'smooth' });
            }
        } catch (err) {
            alert(err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Predict Rating';
        }
    });
});
