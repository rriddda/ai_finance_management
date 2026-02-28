from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

# Training data
texts = [
    "pizza", "burger", "restaurant",
    "uber", "bus", "fuel",
    "movie", "netflix",
    "salary", "bonus"
]

labels = [
    "Food", "Food", "Food",
    "Transport", "Transport", "Transport",
    "Entertainment", "Entertainment",
    "Income", "Income"
]

vectorizer = CountVectorizer()
X = vectorizer.fit_transform(texts)

model = MultinomialNB()
model.fit(X, labels)

def predict_category(text):
    X_test = vectorizer.transform([text])
    return model.predict(X_test)[0]