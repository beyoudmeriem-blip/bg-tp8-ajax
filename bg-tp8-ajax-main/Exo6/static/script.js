"use strict";   // mode strict (slide 51)

// Compteur de lignes
let lignes = 0;
let total_points = 0;   // total des points

// persons sera rempli avec les données reçues du serveur
let persons = [];

// Objet XMLHttpRequest partagé entre les fonctions : slide 46
let httpRequest;

// Crée une ligne et l'ajoute au tableau (6 colonnes avec Edit)
function doInsertRowTable(num, nom, prenom, points) {
    const table = document.getElementsByTagName("table")[0];

    const row = document.createElement("tr");
    row.setAttribute("class", "row");

    const col1 = document.createElement("td");
    const col2 = document.createElement("td");
    const col3 = document.createElement("td");
    const col4 = document.createElement("td");
    const col5 = document.createElement("td");
    const col6 = document.createElement("td");   // NOUVEAU : colonne Edit

    col1.innerText = num;      // num reçoit l'id de la personne
    col2.innerText = nom;
    col3.innerText = prenom;
    col4.innerText = points;

    const input = document.createElement("input");
    input.setAttribute("type", "checkbox");
    col5.append(input);

    input.addEventListener("click", () => markRow(input));

    // NOUVEAU : créer le bouton Edit
    const btnEdit = document.createElement("button");
    btnEdit.innerText = "Edit";                  // remplir son texte
    btnEdit.onclick = function () {              // lui associer un événement onclick
        editRow(btnEdit);   // on passe le bouton pour remonter au parent et lire les colonnes
    };
    col6.append(btnEdit);

    col1.setAttribute("class", "col_number");
    col2.setAttribute("class", "col_text");
    col3.setAttribute("class", "col_text");
    col4.setAttribute("class", "col_number");
    col5.setAttribute("class", "col_chkbox");
    col6.setAttribute("class", "col_edit");      // NOUVEAU

    row.append(col1, col2, col3, col4, col5, col6);
    table.append(row);
}

// Ajoute une personne dans le tableau HTML et met à jour le résumé
function doInsert(id, nom, prenom, points) {
    lignes++;
    doInsertRowTable(id, nom, prenom, points);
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

// ---------- Bouton Ajouter (POST) ----------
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

// ---------- Bouton Supprimer ----------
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

    // on parcourt de la fin vers le début (rows[0] est l'entête)
    for (let i = rows.length - 1; i >= 1; i--) {
        const chk = rows[i].querySelector("input");

        if (chk.checked) {
            const pts = parseInt(rows[i].children[3].innerText);

            // NOUVEAU : récupérer l'id (première colonne) et supprimer en base
            const id = parseInt(rows[i].children[0].innerText);
            deletePerson(id);   // la logique AJAX est dans deletePerson(id)

            total_points -= pts;
            lignes--;
            rows[i].remove();
            persons.splice(i - 1, 1);
        }
    }

    // (pas de renumérotation : la colonne N° contient l'id de la base)

    document.getElementById("chk_all").checked = false;

    alert("Lignes supprimées avec succès !");
    update_summary();
}

// Requête AJAX DELETE /api/persons/<id> : slides 46, 73, 75, 121-122
function deletePerson(id) {
    const req = new XMLHttpRequest();          // slide 46
    req.open('DELETE', '/api/persons/' + id);  // slide 73 (méthode DELETE : slide 121)
    req.send();                                // slide 75
}

// ---------- Edition d'une ligne ----------

// Clic sur le bouton Edit d'une ligne : remplit et affiche le formulaire d'édition
function editRow(btnEdit) {
    // Afficher le formulaire d'édition
    document.getElementById("form_edit_container").hidden = false;
    // Masquer le formulaire d'ajout
    document.getElementById("form_container").hidden = true;

    // Récupérer la ligne tr, en remontant de 2 parents (td puis tr)
    const tr = btnEdit.parentNode.parentNode;

    // Récupérer les valeurs des colonnes
    const td_id     = tr.children[0];
    const td_nom    = tr.children[1];
    const td_prenom = tr.children[2];
    const td_points = tr.children[3];

    // Récupérer les champs du formulaire d'édition
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Remplir le formulaire d'édition avec les valeurs de la ligne
    elt_id.value     = td_id.innerText;
    elt_nom.value    = td_nom.innerText;
    elt_prenom.value = td_prenom.innerText;
    elt_points.value = td_points.innerText;
}

// Bouton Annuler : retour à l'état initial
function annulerEdit() {
    document.getElementById("form_edit_container").hidden = true;
    document.getElementById("form_container").hidden = false;
}

// Bouton Edit du formulaire : requête PUT (slides 46, 73-75, 121-122)
function doEditData() {
    // Récupérer les champs du formulaire d'édition
    const elt_id     = document.getElementById("form_edit_id");
    const elt_nom    = document.getElementById("form_edit_nom");
    const elt_prenom = document.getElementById("form_edit_prenom");
    const elt_points = document.getElementById("form_edit_points");

    // Récupérer leurs valeurs
    const id     = elt_id.value;
    const nom    = elt_nom.value;
    const prenom = elt_prenom.value;
    const points = parseInt(elt_points.value);

    if (nom === "" || prenom === "" || Number.isNaN(points)) {
        alert("Formulaire incomplet !");
    } else {
        // Envoyer la requête PUT avec les valeurs récupérées (AJAX)
        httpRequest = new XMLHttpRequest();                    // slide 46
        httpRequest.open("PUT", "/api/persons/" + id);         // slide 73
        httpRequest.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");  // slide 51

        // Une fois la modification faite (200 OK), on recharge les données
        httpRequest.onreadystatechange = function () {         // slide 74
            if (httpRequest.readyState === 4 && httpRequest.status === 200) {
                actualiser();
            }
        };

        const data = "valNom=" + nom
                   + "&valPrenom=" + prenom
                   + "&valPoints=" + points;
        httpRequest.send(data);                                // slide 75

        elt_nom.value = "";
        elt_prenom.value = "";
        elt_points.value = "";

        // On masque à nouveau le formulaire d'édition
        document.getElementById("form_edit_container").hidden = true;
        document.getElementById("form_container").hidden = false;
    }
}

// ---------- Fonctionnalités en plus ----------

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