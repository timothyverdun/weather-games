function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

//Choisir 4 villes au hasard dont une bonne réponse 

fetch("citydata.json")
    .then((response) => {
        if (!response.ok) {
            throw new Error(`Erreur HTTP : ${response.status}`);
        }
        return response.json();
    })
    .then((response) => {
        console.log(response);
        let cities = []
        for (let i = 0; i < 4; i++) {
            let index = getRandomInt(0, response.length - 1)
            cities.push(response[index])
            response.splice(index, 1)
        }
        console.log(cities)
        const chosenIndex = getRandomInt(0, 3)
        let chosenCity = cities[chosenIndex]
        let cityLat = chosenCity.lat
        let cityLong = chosenCity.long

        // Récupérer et afficher les informations météo
        let data;
        let apiUrl = 'https://api.open-meteo.com/v1/forecast?latitude=' + cityLat + '&longitude=' + cityLong + '&current=temperature_2m,relative_humidity_2m,is_day,precipitation,wind_speed_10m,wind_direction_10m&forecast_days=1'
        console.log(apiUrl)
        fetch(apiUrl)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erreur HTTP : ${response.status}`);
                }
                return response.json();
            })
            .then((response) => {
                data = response.current
                console.log(data);

                const t = data.temperature_2m;
                document.getElementById("temperature").textContent = t;

                let boxColor;
                let textColor;

                if (t < -20) {
                    boxColor = "#082e80";
                    textColor = "white";
                } else if (t < 0) {
                    boxColor = "#1d6fe5";
                    textColor = "white";
                } else if (t < 10) {
                    boxColor = "#8ecae6";
                } else if (t < 20) {
                    boxColor = "#ffd166";
                } else if (t < 30) {
                    boxColor = "#e68d1a";
                } else {
                    boxColor = "#ae1807";
                    textColor = "white";
                }
                const tempBox = document.querySelector(".temp-box");
                tempBox.style.backgroundColor = boxColor;
                tempBox.style.color = textColor;

                let isDayTxt = document.getElementById("is-day")
                let isDayBox = document.querySelector('.day-box')
                let iconEl = document.getElementById("day-icon")
                switch (data.is_day) {
                    case 0: isDayTxt.innerHTML = 'Night'
                        isDayBox.classList.add('night')
                        iconEl.className = "fa-solid fa-moon fa-2x"
                        break;
                    case 1: isDayTxt.innerHTML = 'Day'
                        isDayBox.classList.add('day')
                        iconEl.className = "fa-solid fa-sun fa-2x"
                        break;
                    default: isDayBox.innerHTML = '-'
                }
                document.getElementById("precipitation").innerHTML = data.precipitation
                document.getElementById("humidity").innerHTML = data.relative_humidity_2m
                document.getElementById("wind-speed").innerHTML = data.wind_speed_10m
                let windDirectionBox = document.getElementById("wind-direction")
                windDirectionBox.style.display = 'inline-block'
                windDirectionBox.style.transform = `rotate(${data.wind_direction_10m}deg)`;
            })
            .catch((error) => {
                console.error(error);
            });

        //Afficher les 4 options de réponse
        let isAnswered = false
        let answersBox = document.getElementById("answers-box")
        answersBox.innerHTML = ""
        cities.forEach((city) => {
            let newButton = document.createElement('button')
            newButton.addEventListener('click', (event) => {
                checkAnswer(event.currentTarget);
            })
            newButton.innerHTML = '<span>' + city.name + '</span>' + " (" + city.country + ")"
            answersBox.appendChild(newButton)
        })

        //Fonction lorsque réponse choisie
        let allButtons = answersBox.querySelectorAll('button')
        let playButton = document.getElementById('play-button')
        function checkAnswer(element) {
            if (isAnswered == false) {
                if (element.querySelector('span').innerHTML == chosenCity.name) {
                    element.classList.add('true-button')
                } else {
                    allButtons.forEach((e) => {
                        if (e.querySelector('span').innerHTML == chosenCity.name) {
                            e.classList.add('true-button')
                        } element.classList.add('false-button')
                    })
                }
                isAnswered = true
                playButton.classList.remove('hidden')
            }
        }

        //Fonction rejouer
        playButton.addEventListener('click', function () {
            window.location.reload()
        })

    })
    .catch((error) => {
        console.error(error);
    });
