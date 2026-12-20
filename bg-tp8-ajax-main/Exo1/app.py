from flask import Flask, render_template

app = Flask(__name__)

# Liste de dictionnaires (les données à afficher)
PERSONS = [
    {"id": 1, "nom": "JOHN",   "prenom": "DOE",     "points": 15},
    {"id": 2, "nom": "BOB",    "prenom": "CARLTON", "points": 9},
    {"id": 3, "nom": "RAYANE", "prenom": "SMITH",   "points": 13},
]

# Route "/" : affiche la page d'accueil avec le bouton
@app.route("/")
def index():
    return render_template("index.html")

# Route "/getData" : renvoie une page HTML qui affiche les données
@app.route("/getData")
def getData():
    return render_template("data.html", persons=PERSONS)

if __name__ == "__main__":
    app.run(port=5000, debug=True)