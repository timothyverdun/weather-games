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

// Éléments de pinthetemp.html
let texteVilleDepart = document.getElementById("start-city")
let texteTempDepart = document.getElementById("start-temp")
let texteCible = document.getElementById("target")
let texteTotal = document.getElementById("total")
let texteNbChoix = document.getElementById("nb-cities")
let boiteVilles = document.getElementById("cities-box")
let texteResultat = document.getElementById("result")
let boutonStop = document.getElementById("stop-button")
let boutonRejouer = document.getElementById("replay-button")

document.getElementById("max-cities").innerHTML = maxChoix
document.getElementById("max-choices").innerHTML = maxChoix

boutonStop.addEventListener("click", () => {
    finDePartie()
})
boutonRejouer.addEventListener("click", () => {
    nouvellePartie()
})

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

    texteVilleDepart.innerHTML = villeDepart.name + " (" + villeDepart.country + ")"
    texteTempDepart.innerHTML = villeDepart.temperature
    texteCible.innerHTML = cible
    texteResultat.innerHTML = ""
    boutonStop.disabled = false
    boutonRejouer.disabled = false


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
    bouton.classList.add("chosen")
    afficherTotal()

    if (nbChoix == maxChoix) {
        finDePartie()
    }
}

function afficherTotal() {
    texteTotal.innerHTML = total
    texteNbChoix.innerHTML = nbChoix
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
