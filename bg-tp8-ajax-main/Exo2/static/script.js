let httpRequest;
let table;
let persons;

function getData() {
    // Etape 1: instancier XMLHttpRequest : slides 46, 67-68
    httpRequest = new XMLHttpRequest();

    // Etape 2: paramétrer la requête avec open() : slide 73
    httpRequest.open("GET", "/getData");

    // Etape 3: fonction à appeler quand la réponse arrive : slides 74, 76
    httpRequest.onreadystatechange = doAfficherData;

    // Etape 4: envoyer la requête avec send() : slide 75
    httpRequest.send();
}

function doAfficherData() {
    // Etape 1: requête terminée ? readyState : slide 77
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Etape 2: code HTTP 200 ? status : slide 78
        if (httpRequest.status === 200) {
            // Etape 3: contenu de la réponse : responseText : slide 79
            let reponse = httpRequest.responseText;

            // Etape 4: texte JSON -> tableau JS : slides 62-63
            persons = JSON.parse(reponse);

            // Etape 5: créer le tableau HTML : slides 65, 80
            table = createTable();

            // Etape 6: un tr par personne : slides 65, 80
            for (let person of persons) {
                insertRow(person, table);
            }
            document.body.append(table);
        } else {
            alert("Petit soucis !");
        }
    }
}

// Construction du tableau HTML avec le DOM : slides 65, 80
function createTable() {
    if (typeof table !== "undefined") {
        table.remove();
    }

    table = document.createElement("table");
    table.setAttribute("border", 1);

    let row = document.createElement("tr");
    let th_id     = document.createElement("th");
    let th_nom    = document.createElement("th");
    let th_prenom = document.createElement("th");
    let th_points = document.createElement("th");

    th_id.innerText     = "Id";
    th_nom.innerText    = "Nom";
    th_prenom.innerText = "Prénom";
    th_points.innerText = "Points";

    row.append(th_id);
    row.append(th_nom);
    row.append(th_prenom);
    row.append(th_points);
    table.append(row);

    return table;
}

// Insertion d'un tr dans le tableau HTML : slides 65, 80
function insertRow(person, table) {
    let row = document.createElement("tr");

    let td_id     = document.createElement("td");
    let td_nom    = document.createElement("td");
    let td_prenom = document.createElement("td");
    let td_points = document.createElement("td");

    td_id.innerText     = person["id"];
    td_nom.innerText    = person["nom"];
    td_prenom.innerText = person["prenom"];
    td_points.innerText = person["points"];

    row.append(td_id);
    row.append(td_nom);
    row.append(td_prenom);
    row.append(td_points);

    table.append(row);
}