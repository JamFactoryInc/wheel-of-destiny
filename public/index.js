let piecolors = d3.interpolateSinebow;
let w = 500,
    h = 500,
    r = Math.min(w, h) / 2;


let comments = {
    100: ["What a surprise", "I'm shocked", "Who could have guessed?"],
    90: [
        "It could have been anyone",
        "Close one",
        "Finally!",
        "Who could have guessed?",
    ],
    80: ["Finally!", "Who could have guessed?"],
    70: ["Finally!", "Who could have guessed?", ""],
    60: [""],
    50: [""],
    40: [""],
    30: [""],
    20: [""],
    10: [""],
    0: [
        "Ouch",
        "I guess you're lucky",
        "Gotcha!",
    ],
};

let newSelectedTeam = 0;
let selectedTeam = 0;
let chosenName;
let weightSum;
let anglePerSegment;

let colorCounter = 0;
let isCelebrating = false;
let isSpinning = false;
let isEditing = false;

let fireworks;
let fireworksContainer;

let explodedData = [];

window.addEventListener("DOMContentLoaded", e => {
    load();

    document.getElementById("chart").addEventListener("mousedown", () => {
        if (!isSpinning && !isCelebrating && !isEditing) {
            randomize();
        }
    });

    if (config.darkMode) {
        setDarkMode();
        document.getElementById("darkmode-toggle").checked = true;
    }
})
