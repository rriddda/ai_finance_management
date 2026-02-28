import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB

# Sample training data
data = {
    "text": [
        "Swiggy order",
        "Zomato food",
        "Uber ride",
        "Bus ticket",
        "Electricity bill",
        "Water bill",
        "Salary credit",
        "Freelance payment"
    ],
    "category": [
        "Food",
        "Food",
        "Travel",
        "Travel",
        "Bills",
        "Bills",
        "Income",
        "Income"
    ]
}

df = pd.DataFrame(data)

vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df["text"])

model = MultinomialNB()
model.fit(X, df["category"])


def predict_category(text):
    X_input = vectorizer.transform([text])
    prediction = model.predict(X_input)
    return prediction[0]