import os, joblib
import pandas as pd
from flask import Flask, request, jsonify, render_template
from sklearn.preprocessing import LabelEncoder

app = Flask(__name__)
model = joblib.load('movie_rating_model.pkl')
df = pd.read_csv('dataset/IMDb Movies India.csv', encoding='ISO-8859-1').dropna(subset=['Rating'])

# Clean dataset columns in a single loop
for col, pattern, default in [('Year', r'(\d{4})', 2020), ('Duration', r'(\d+)', 130), ('Votes', None, 1000)]:
    s = df[col].astype(str)
    if pattern: s = s.str.extract(pattern)[0]
    if col == 'Votes': s = s.str.replace(',', '')
    df[col] = pd.to_numeric(s, errors='coerce').fillna(default)

encoders = {}
for col in ['Genre', 'Director', 'Actor 1', 'Actor 2', 'Actor 3']:
    df[col] = df[col].fillna('Unknown').astype(str)
    encoders[col] = LabelEncoder().fit(list(df[col].unique()) + ['Unknown'])

# Pre-calculate unique genres, directors, and actors lists once at startup
genres = sorted([g for g in df['Genre'].unique() if g != 'Unknown'])
directors = sorted([d for d in df['Director'].unique() if d != 'Unknown'])
actors = sorted([a for a in pd.concat([df['Actor 1'], df['Actor 2'], df['Actor 3']]).unique() if a != 'Unknown'])

# Pre-compile movie records into list-of-dicts for fast rating proximity search
all_movies = []
movies_by_genre = {}
for _, r in df.iterrows():
    m = {
        'Name': r['Name'],
        'Year': int(r['Year']),
        'Rating': float(r['Rating']),
        'Genre': str(r['Genre']),
        'Director': r['Director'],
        'Votes': float(r['Votes'])
    }
    all_movies.append(m)
    genre_str = m['Genre'].lower()
    for g in [g.strip() for g in genre_str.split(',')]:
        if g not in movies_by_genre:
            movies_by_genre[g] = []
        movies_by_genre[g].append(m)

@app.route('/')
def home(): 
    return render_template('index.html', genres=genres, directors=directors, actors=actors)

@app.route('/api/predict', methods=['POST'])
def predict():
    data = request.json or {}
    encoded = []
    
    # Safely encode categorical strings
    for col in ['Genre', 'Director', 'Actor 1', 'Actor 2', 'Actor 3']:
        val = data.get(col, 'Unknown')
        le = encoders[col]
        encoded.append(int(le.transform([val if val in le.classes_ else 'Unknown'])[0]))
        
    features = encoded + [
        float(data.get('Year', 2020)),
        float(data.get('Duration', 130)),
        float(data.get('Votes', 1000))
    ]
    
    # Predict rating using model
    pred_df = pd.DataFrame([features], columns=['Genre', 'Director', 'Actor 1', 'Actor 2', 'Actor 3', 'Year', 'Duration', 'Votes'])
    pred = round(float(model.predict(pred_df)[0]), 2)
    
    # Recommend similar movies using pre-compiled python dict lookup
    genre = data.get('Genre', 'Unknown').strip().lower()
    
    matching_movies = []
    if genre != 'unknown' and genre:
        for g, m_list in movies_by_genre.items():
            if genre in g:
                matching_movies.extend(m_list)
                
    if not matching_movies:
        matching_movies = all_movies
    else:
        # Deduplicate matching movies
        seen = set()
        dedup = []
        for m in matching_movies:
            m_id = id(m)
            if m_id not in seen:
                seen.add(m_id)
                dedup.append(m)
        matching_movies = dedup
        
    # Sort matching movies by diff and then descending votes
    matching_movies.sort(key=lambda m: (abs(m['Rating'] - pred), -m['Votes']))
    
    similar = [{
        'Name': r['Name'], 'Year': r['Year'], 'Rating': r['Rating'],
        'Genre': r['Genre'], 'Director': r['Director']
    } for r in matching_movies[:5]]
    
    return jsonify({'rating': pred, 'similar_movies': similar})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
