const form = document.getElementById("guess-form");
const slider = document.getElementById("temperature");
const output = document.getElementById("value");
const submitBtn = document.getElementById("submit");
const replayBtn = document.getElementById("replay");
const cityEl = document.getElementById("city");
const resultEl = document.getElementById("result");

let cities = [];
let realTemperature = null;

async function fetchJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }
    return response.json();
}

function getVerdict(diff) {
    if (diff <= 1) return { text: "Spot on!", level: "great" };
    if (diff <= 3) return { text: "So close!", level: "good" };
    if (diff <= 7) return { text: "Not bad!", level: "ok" };
    if (diff <= 15) return { text: "Quite far…", level: "bad" };
    return { text: "Way off!", level: "terrible" };
}

function verify() {
    const guess = slider.valueAsNumber;
    const diff = Math.abs(guess - realTemperature);
    const { text, level } = getVerdict(diff);

    resultEl.innerHTML = `
        <div class="result-card result-card--${level}">
            <p class="result-card__verdict">${text}</p>
            <dl class="result-card__stats">
                <div>
                    <dt>Actual</dt>
                    <dd>${realTemperature} °C</dd>
                </div>
                <div>
                    <dt>Your guess</dt>
                    <dd>${guess.toFixed(1)} °C</dd>
                </div>
                <div>
                    <dt>Difference</dt>
                    <dd>${diff.toFixed(1)} °C</dd>
                </div>
            </dl>
        </div>
    `;

    slider.disabled = true;
    submitBtn.hidden = true;
    replayBtn.hidden = false;
    replayBtn.focus();
}
async function startRound() {
    realTemperature = null;
    resultEl.textContent = "";
    cityEl.textContent = "Loading…";
    slider.disabled = false;
    slider.value = 0;
    output.textContent = slider.value;
    submitBtn.hidden = false;
    submitBtn.disabled = true;
    replayBtn.hidden = true;

    try {
        if (cities.length === 0) {
            cities = await fetchJson("citydata.json");
        }

        const city = cities[Math.floor(Math.random() * cities.length)];
        cityEl.textContent = city.name;

        const weather = await fetchJson(
            `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.long}&current=temperature_2m`
        );
        realTemperature = weather.current.temperature_2m;

        submitBtn.disabled = false;
    } catch (error) {
        console.error(error);
        cityEl.textContent = "Unable to load data.";
        submitBtn.hidden = true;
        replayBtn.hidden = false;
    }
}

slider.addEventListener("input", () => {
    output.textContent = slider.value;
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (realTemperature === null) return;
    verify();
});

replayBtn.addEventListener("click", () => {
    startRound();
    slider.focus();
});

startRound();