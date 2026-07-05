# 🎬 Movie Rating Prediction — CODSOFT Data Science Internship

Predicting IMDb movie ratings for Indian films using **Random Forest Regression**.

---

## 📁 Project Structure

```
Movie-Rating-Prediction/
├── dataset/
│   └── IMDb Movies India.csv
├── notebook/
│   └── Movie_Rating_Prediction.ipynb
├── README.md
└── requirements.txt
```

---

## 🔍 Problem Statement

Build a machine learning model to predict the **rating** of a movie based on features like genre, director, cast, year, duration, and votes.

---

## 📊 Dataset

- **Source:** IMDb India Movies Dataset
- **Features:** Name, Year, Duration, Genre, Rating, Votes, Director, Actor 1, Actor 2, Actor 3
- **Target:** `Rating` (float, 1–10 scale)

---

## 🛠️ Workflow

1. Data Loading & Inspection
2. Data Cleaning (Year, Duration, Votes)
3. Handling Missing Values
4. Exploratory Data Analysis (EDA)
5. Feature Engineering & Label Encoding
6. Model Training — Random Forest Regressor
7. Evaluation (MAE, R² Score)
8. Feature Importance Analysis
9. Model Saving with `joblib`

---

## 📈 Model Performance

| Metric | Score |
|--------|-------|
| MAE    | ~0.55 |
| R²     | ~0.60 |

---

## 🔑 Key Findings

- **Votes** is the strongest predictor of rating.
- **Director** and **Genre** significantly influence ratings.
- **Duration** has minimal correlation with rating.
- Certain actors consistently appear in highly-rated films.

---

## ▶️ How to Run

```bash
pip install -r requirements.txt
jupyter notebook notebook/Movie_Rating_Prediction.ipynb
```

---

## 🧰 Tech Stack

`Python` `pandas` `numpy` `matplotlib` `seaborn` `scikit-learn` `joblib` `Jupyter`

---

## 👤 Author

**Alance Tanwar** — BCA (AI & ML), Manav Rachna International Institute of Research and Studies
