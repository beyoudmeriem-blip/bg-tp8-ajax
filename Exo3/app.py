from flask import Flask, request, jsonify, make_response
from flaskext.mysql import MySQL   # connecteur Flask <-> MySQL : slide 7

app = Flask(__name__)

# Connecteur MySQL (comme dans le TP7) : slides 6-7 
mysql = MySQL()
app.config['MYSQL_DATABASE_USER'] = 'root'          # à adapter
app.config['MYSQL_DATABASE_PASSWORD'] = ''          # à adapter
app.config['MYSQL_DATABASE_DB'] = 'db_persons'      # base de données : slide 5
app.config['MYSQL_DATABASE_HOST'] = 'localhost'
mysql.init_app(app)


#  Règles REST : nommage des routes /persons (slide 120), méthodes HTTP (slide 121),
#  codes de réponse (slide 122), préfixe /api (slide 123) 

# ENDPOINT CONSULTATION : GET -> SELECT, réponse 200 (slides 120-122, 124)
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON
    data = cursor.fetchall()
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON : slides 57-58
    return make_response(jsonify(json_data), 200)


# ENDPOINT INSERTION : POST -> INSERT, réponse 201 CREATED (slides 120-122, 125)
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT
    req = "INSERT INTO person VALUES("+new_ID+", '"+nom+"', '"+prenom+"','"+points+"')"

    cursor.execute(req)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    # Je peux retourner l'ID de la personne créée
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)


# ENDPOINT MISE A JOUR : PUT -> UPDATE, réponse 200 (slides 120-122, 126-127)
# <string:id> est un argument qui cible une ligne (slide 120)
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom    = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE
    cursor.execute("UPDATE person set "
                   " nom='"+nom+"'"
                   ", prenom='"+prenom+"'"
                   ", points="+points+
                   " where id="+id)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# ENDPOINT SUPPRESSION : DELETE -> DELETE, réponse 204 NO CONTENT (slides 120-122, 128-129)
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE
    cursor.execute("DELETE FROM person where id="+id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


if __name__ == "__main__":
    app.run(port=5000, debug=True)