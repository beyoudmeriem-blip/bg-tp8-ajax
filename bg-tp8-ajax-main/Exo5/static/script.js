"use strict";   // mode strict (slide 51)

// Compteur de lignes
let lignes = 0;
let total_points = 0;   // total des points

// persons sera rempli avec les données reçues du serveur
let persons = [];

// Objet XMLHttpRequest partagé entre les fonctions : slide 46
let httpRequest;

// Crée une ligne et l'ajoute au tableau
function doInsertRowTable(num, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];

    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");

    col1.innerText = num;      // num reçoit l'id de la personne
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    const input = document.createElement("input");
    input.setAttribute("type", "checkbox");
    col5.append(input);

    input.addEventListener("click", () => markRow(input));

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");

    row.append(col1, col2, col3, col4, col5);
    table.append(row);
}

// Ajoute une personne dans le tableau HTML et met à jour le résumé
function doInsert(id, nom, prenom, points) {     // paramètre id ajouté
    lignes++;
    // const num = lignes;                        // mis en commentaire : ne sert plus
    doInsertRowTable(id, nom, prenom, points);    // on passe id
    total_points += points;
    update_summary();
}

// Met à jour le résumé sous le tableau
function update_summary() {
    const p1 = document.getElementById("p1");
    const p3 = document.getElementById("p3");
    p1.innerText = lignes + " ligne(s)";
    p3.innerText = "Total point(s)= " + total_points;
}

// ---------- Bouton Actualiser ----------
function actualiser() {
    // getPersons va récupérer les données du serveur
    getPersons();
}

// Requête AJAX GET /api/persons : slides 46-47, 73-75
function getPersons() {
    httpRequest = new XMLHttpRequest();                    // slide 46
    httpRequest.open('GET', '/api/persons');               // slide 73
    httpRequest.onreadystatechange = doAfficherPersons;    // slides 74, 76
    httpRequest.send();                                    // slide 75
}

function doAfficherPersons() {
    // Etape 1: requête terminée ? readyState : slide 77
    if (httpRequest.readyState === XMLHttpRequest.DONE) {
        // Etape 2: code HTTP 200 ? status : slide 78
        if (httpRequest.status === 200) {

            // Supprimer les anciennes lignes (évite l'accumulation)
            const table = document.getElementsByTagName("table")[0];
            const rows = table.getElementsByClassName("row");
            while (rows.length > 0) {
                rows[0].remove();
            }
            // réinitialiser les compteurs
            lignes = 0;
            total_points = 0;

            // Etape 3: contenu de la réponse : responseText : slide 79
            const reponse = httpRequest.responseText;

            // Etape 4: parser le JSON en tableau JS : slides 62-63
            persons = JSON.parse(reponse);

            // Etape 5: parcourir persons et insérer les lignes : slides 65, 80
            for (const person of persons) {
                doInsert(person.id, person.nom, person.prenom, person.points);
            }
            update_summary();
        } else {
            alert('Petit soucis !');
        }
    }
}

// ---------- Bouton Ajouter ----------
function doNewData() {
    const elt_nom = document.getElementById("form_nom");
    const elt_prenom = document.getElementById("form_prenom");
    const elt_points = document.getElementById("form_points");

    const nom = elt_nom.value;
    const prenom = elt_prenom.value;
    const texte_points = elt_points.value;

    // si un champ est vide : bordure rouge
    const champs = [elt_nom, elt_prenom, elt_points];
    let valide = true;
    for (const champ of champs) {
        if (champ.value === "") {
            champ.style.borderColor = "red";
            valide = false;
        } else {
            champ.style.borderColor = "";
        }
    }
    if (valide === false) {
        alert("Veuillez remplir tous les champs !");
        return;
    }

    const points = parseInt(texte_points);

    // Requête AJAX POST : slides 46-47, 73-75
    httpRequest = new XMLHttpRequest();
    httpRequest.open("POST", "/api/persons");
    // Type de contenu envoyé : un formulaire (slide 51 : Content-Type)
    httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

    // Fonction anonyme exécutée quand la réponse arrive : slide 74
    httpRequest.onreadystatechange = function () {
        // 201 = CREATED : slide 122
        if (httpRequest.readyState === 4 && httpRequest.status === 201) {
            const resp = JSON.parse(httpRequest.response);
            // id de la ligne créée, renvoyé par le serveur
            const id = resp[0]["id"];
            doInsert(id, nom, prenom, points);
            persons.push({ id: id, nom: nom, prenom: prenom, points: points });
        }
    };

    // Données envoyées (mêmes noms que request.form dans app.py)
    const data = "valNom=" + nom + "&valPrenom=" + prenom + "&valPoints=" + points;
    httpRequest.send(data);

    // on vide les champs
    elt_nom.value = "";
    elt_prenom.value = "";
    elt_points.value = "";
}

// Affiche le tableau persons dans la console
function consoleTableau() {
    console.log(persons);
}

// Supprime les lignes cochées
function deleteRow() {
    if (lignes === 0) {
        alert("Le tableau est vide !");
        return;
    }

    const table = document.querySelector("table");
    const cochees = table.querySelectorAll(".col_chkbox input:checked");

    if (cochees.length === 0) {
        alert("Sélectionnez au moins une ligne !");
        return;
    }

    if (confirm("Voulez-vous vraiment supprimer les lignes sélectionnées ?") === false) {
        return;
    }

    const rows = table.querySelectorAll("tr");

    for (let i = rows.length - 1; i >= 1; i--) {
        const chk = rows[i].querySelector("input");

        if (chk.checked) {
            const pts = parseInt(rows[i].children[3].innerText);

            total_points -= pts;
            lignes--;
            rows[i].remove();
            persons.splice(i - 1, 1);
        }
    }

    const restantes = table.querySelectorAll("tr");
    for (let i = 1; i < restantes.length; i++) {
        restantes[i].children[0].innerText = i;
    }

    document.getElementById("chk_all").checked = false;

    alert("Lignes supprimées avec succès !");
    update_summary();
}

// Coche ou décoche toutes les lignes
function toggleAll() {
    const chk_all = document.getElementById("chk_all");
    const chks = document.querySelectorAll("td.col_chkbox input");
    for (const chk of chks) {
        chk.checked = chk_all.checked;
        markRow(chk);
    }
}

// Colore la ligne si la case est cochée
function markRow(chk) {
    const row = chk.parentNode.parentNode;
    if (chk.checked) {
        row.classList.add("selected");
    } else {
        row.classList.remove("selected");
    }
}

// Au chargement : on récupère les données du serveur
function init() {
    getPersons();
}
init();