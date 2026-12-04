let maxChoix = 5          // nombre maximum de villes à choisir
let annee = 2025          // année utilisée pour les températures moyennes

let villes = []           // toutes les villes de citydata.json
let villeDepart           // ville de départ
let cible = 0             // température cible
let total = 0             // total actuel
let nbChoix = 0           // nombre de villes choisies
let partieFinie = false

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function arrondir(nombre) {
    return Math.round(nombre * 10) / 10
}

let titre = document.createElement("h1")
titre.innerHTML = "Pin the temperature"
document.body.appendChild(titre)

let regles = document.createElement("p")
regles.innerHTML = "Ajouter les villes pour atteindre la T° moyenne " + maxChoix 
document.body.appendChild(regles)

let texteDepart = document.createElement("p")
texteDepart.innerHTML = "Loading..."
document.body.appendChild(texteDepart)

let texteCible = document.createElement("p")
document.body.appendChild(texteCible)

let texteTotal = document.createElement("p")
document.body.appendChild(texteTotal)

let boiteVilles = document.createElement("div")
document.body.appendChild(boiteVilles)

let boutonStop = document.createElement("button")
boutonStop.innerHTML = "Stop here"
boutonStop.addEventListener("click", () => {
    finDePartie()
})
document.body.appendChild(boutonStop)

let boutonRejouer = document.createElement("button")
boutonRejouer.innerHTML = "New game"
boutonRejouer.addEventListener("click", () => {
    nouvellePartie()
})
document.body.appendChild(boutonRejouer)

let texteResultat = document.createElement("p")
document.body.appendChild(texteResultat)

fetch("citydata.json")
    .then((response) => {
        if (!response.ok) {
            throw new Error(`Erreur HTTP : ${response.status}`);
        }
        return response.json();
    })
    .then((response) => {
        villes = response

        let latitudes = ""
        let longitudes = ""
        for (let i = 0; i < villes.length; i++) {
            if (i > 0) {
                latitudes = latitudes + ","
                longitudes = longitudes + ","
            }
            latitudes = latitudes + villes[i].lat
            longitudes = longitudes + villes[i].long
        }

        let apiurl = "https://archive-api.open-meteo.com/v1/archive?latitude=" + latitudes + "&longitude=" + longitudes + "&start_date=" + annee + "-01-01&end_date=" + annee + "-12-31&daily=temperature_2m_mean"
        console.log(apiurl)

        fetch(apiurl)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erreur HTTP : ${response.status}`);
                }
                return response.json();
            })
            .then((response) => {
                console.log(response)
                for (let i = 0; i < villes.length; i++) {
                    let temperatures = response[i].daily.temperature_2m_mean
                    villes[i].temperature = calculerMoyenne(temperatures)
                }
                nouvellePartie()
            })
            .catch((error) => {
                console.error(error);
            });
    })
    .catch((error) => {
        console.error(error);
    });


function calculerMoyenne(temperatures) {
    let somme = 0
    let nombre = 0
    for (let i = 0; i < temperatures.length; i++) {
        if (temperatures[i] != null) {
            somme = somme + temperatures[i]
            nombre = nombre + 1
        }
    }
    return arrondir(somme / nombre)
}

// Nouvelle partie
function nouvellePartie() {
    let indexDepart = getRandomInt(0, villes.length - 1)
    villeDepart = villes[indexDepart]

    let villesProposees = []
    for (let i = 0; i < villes.length; i++) {
        if (i != indexDepart) {
            villesProposees.push(villes[i])
        }
    }

    let copie = villesProposees.slice()
    cible = villeDepart.temperature
    let nombreVilles = getRandomInt(3, maxChoix)
    for (let i = 0; i < nombreVilles; i++) {
        let index = getRandomInt(0, copie.length - 1)
        cible = cible + copie[index].temperature
        copie.splice(index, 1)
    }
    cible = Math.round(cible)

    total = villeDepart.temperature
    nbChoix = 0
    partieFinie = false

    texteDepart.innerHTML = "Start: " + villeDepart.name + " (" + villeDepart.country + ") : " + villeDepart.temperature + " °C"
    texteCible.innerHTML = "Target: " + cible + " °C"
    texteResultat.innerHTML = ""
    boutonStop.disabled = false


    boiteVilles.innerHTML = ""
    villesProposees.forEach((ville) => {
        let nouveauBouton = document.createElement("button")
        nouveauBouton.innerHTML = ville.name + " (? °C)"
        nouveauBouton.addEventListener("click", (event) => {
            choisirVille(ville, event.currentTarget)
        })
        boiteVilles.appendChild(nouveauBouton)
    })

    afficherTotal()
}


function choisirVille(ville, bouton) {
    if (partieFinie == true) {
        return
    }
    total = arrondir(total + ville.temperature)
    nbChoix = nbChoix + 1
    bouton.innerHTML = ville.name + " (" + ville.temperature + " °C)"
    bouton.disabled = true
    afficherTotal()

    if (nbChoix == maxChoix) {
        finDePartie()
    }
}

function afficherTotal() {
    texteTotal.innerHTML = "Total: " + total + " °C (" + nbChoix + " / " + maxChoix + " cities)"
}


function finDePartie() {
    if (partieFinie == true) {
        return
    }
    partieFinie = true
    boutonStop.disabled = true

    // Désactiver tous les boutons des villes
    let tousLesBoutons = boiteVilles.querySelectorAll("button")
    tousLesBoutons.forEach((bouton) => {
        bouton.disabled = true
    })

    let ecart = arrondir(Math.abs(cible - total))
    let message = ""
    if (ecart < 1) {
        message = "Perfect!"
    } else if (ecart < 3) {
        message = "Excellent"
    } else if (ecart < 8) {
        message = "Not bad"
    } else {
        message = "Missed"
    }
    texteResultat.innerHTML = message + " You are " + ecart + " °C away from the target."
}
