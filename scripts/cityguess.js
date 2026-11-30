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
        const choosedindex = getRandomInt(0, 3)
        let choosedcity = cities[choosedindex]
        let citylat = choosedcity.lat
        let citylong = choosedcity.long

        // Récupérer et afficher les informations météo
        let data;
        let apiurl = 'https://api.open-meteo.com/v1/forecast?latitude=' + citylat + '&longitude=' + citylong + '&current=temperature_2m,relative_humidity_2m,is_day,precipitation,wind_speed_10m,wind_direction_10m&forecast_days=1'
        console.log(apiurl)
        fetch(apiurl)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Erreur HTTP : ${response.status}`);
                }
                return response.json();
            })
            .then((response) => {
                data = response.current
                console.log(data);

                document.getElementById("temperature").innerHTML = data.temperature_2m
                let isdaybox = document.getElementById("isday")
                switch (data.is_day) {
                    case 0: isdaybox.innerHTML = 'Night';
                    break;
                    case 1: isdaybox.innerHTML = 'Day'
                    break;
                    default : isdaybox.innerHTML = '-'
                }
                document.getElementById("precipitation").innerHTML = data.precipitation
                document.getElementById("humidity").innerHTML = data.relative_humidity_2m
                document.getElementById("windspeed").innerHTML = data.wind_speed_10m
                let winddirectionbox = document.getElementById("winddirection")
                winddirectionbox.style.display = 'inline-block'
                winddirectionbox.style.transform = `rotate(${data.wind_direction_10m}deg)`;
            })
            .catch((error) => {
                console.error(error);
            });

        //Afficher les 4 options de réponse
        let isanwser = false
        let anwsersBox = document.getElementById("anwsersBox")
        anwsersBox.innerHTML = ""
        cities.forEach((city) => {
            let newButton = document.createElement('button')
            newButton.addEventListener('click', (event) => {
                checkAnwser(event.currentTarget);
            })
            newButton.innerHTML = '<span>' + city.name + '</span>' + " (" + city.country + ")"
            anwsersBox.appendChild(newButton)
        })

        //Fonction lorsque réponse choisie
        let allButtons = anwsersBox.querySelectorAll('button')
        let playButton = document.getElementById('play-button')
        function checkAnwser(element) {
            if (isanwser == false) {
                if (element.querySelector('span').innerHTML == choosedcity.name) {
                    element.classList.add('true-button')
                } else {
                    allButtons.forEach((e) => {
                        if (e.querySelector('span').innerHTML == choosedcity.name) {
                            e.classList.add('true-button')
                        } element.classList.add('false-button')
                    })
                }
                isanwser = true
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
