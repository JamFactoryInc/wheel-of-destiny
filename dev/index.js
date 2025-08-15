let piecolors = d3.interpolateSinebow;
let w = 500,
    h = 500,
    r = Math.min(w, h) / 2;

let teams = ["Default"];

let data = [{ name: "Example Name", weight: 1 }];
let comments = {
    100: ["What a surprise", "I'm shocked", "Who could have guessed?"],
    90: [
        "It could have been anyone",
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
        "Probably don't take up gambling",
        "Didn't you just...?",
        "Surprise!",
    ],
};
let dadJoke = "";
function getDadJoke() {
    fetch("https://icanhazdadjoke.com/", {
        headers: {
            Accept: "application/json",
        },
    })
        .then(function (response) {
            console.log(response);
            return response.json();
        })
        .then(function (data) {
            dadJoke = data.joke;
            console.log(dadJoke);
        })
        .catch(function (err) {
            console.log(err);
            dadJoke = "";
        });
}
if (new Date().getDay() === 5) {
    getDadJoke();
}

function getComment(percentage) {
    const key = Math.floor(percentage * 10) * 10;
    let options = comments[key];
    if (dadJoke !== "") {
        options = [dadJoke];
    }
    console.log(options);
    return options[Math.floor(Math.random() * options.length)];
}

let deferredPeople = [];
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

function load() {
    migrate();
    loadData();
    loadTeams();
    document.querySelector("h1").innerText = teams[selectedTeam];
    document.querySelectorAll("#editor span").forEach((element) => {
        element.remove();
    });
    document.querySelectorAll("#options span").forEach((element) => {
        element.remove();
    });
    getPeople().forEach((person) => {
        insertField(person.name.split("|")[0], person.weight);
    });
    teams.forEach((team, index) => {
        insertTeam(team, index);
    });

    document.querySelector("#chart svg")?.remove();

    weightSum = getFilteredPeople().reduce((accumulator, object) => {
        return accumulator + (object.weight < 0 ? 0 : object.weight);
    }, 0);
    anglePerSegment = 360 / weightSum;

    colorCounter = 0;
    isCelebrating = false;
    isSpinning = false;

    explodedData = [];

    getFilteredPeople().forEach((person) => {
        for (let i = 0; i < person.weight; i++) {
            explodedData.push(person.name);
        }
    });

    explodedData.reverse();

    var svgPie = d3
        .select("#chart")
        .append("svg")
        .attr("width", w)
        .attr("height", h)
        .append("g")
        .attr("transform", "translate(" + w / 2 + "," + h / 2 + ")");

    var arc = d3.arc().outerRadius(r).innerRadius(75);

    var labelArc = d3
        .arc()
        .outerRadius(r - 20)
        .innerRadius(r - 5);

    var pie = d3
        .pie()
        .sort(null)
        .value(function (d) {
            return d.weight;
        });

    var pie = svgPie
        .selectAll(".arc")
        .data(
            pie(
                getFilteredPeople().map((person) => {
                    return {
                        name: person.name.split("|")[0],
                        weight: person.weight,
                    };
                })
            )
        )
        .enter()
        .append("g")
        .attr("class", "arc");

    pie.append("path")
        .attr("d", arc)
        .style("fill", (d) => {
            colorCounter += 1 / data.length;
            return piecolors(colorCounter);
        });

    pie.append("text")
        .attr("transform", (d) => {
            var midAngle = d.startAngle / 2 + d.endAngle / 2;
            return (
                "translate(" +
                (labelArc.centroid(d)[0] + 7 * Math.cos(midAngle)) +
                "," +
                (labelArc.centroid(d)[1] + 7 * Math.sin(midAngle)) +
                ") rotate(-90) rotate(" +
                (midAngle * 180) / Math.PI +
                ")"
            );
        })
        .attr("text-anchor", "end")
        .attr("font-size", (d) => {
            let retVar;
            data.forEach((person) => {
                if (person.name === d.data.name) {
                    if (person.weight * anglePerSegment <= 10) {
                        retVar = "1em";
                    }
                }
            });
            if (!retVar) {
                return "2em";
            }
            return retVar;
        })
        .text((d) => {
            return d.data.weight > 0 ? d.data.name : "";
        });

    let element = document.getElementById("chart");
    element.style.WebkitTransitionDuration = "0s";
    element.style.webkitTransform = `rotate(0deg)`;
}

load();

function getPersonFromAngle(angle) {
    segmentNumber = Math.floor(((angle + 270) % 360) / anglePerSegment);
    return explodedData[segmentNumber];
}

function randomize() {
    getDadJoke();
    isSpinning = true;
    let randomAngle = Math.floor(Math.random() * 360 + 3000);
    let element = document.getElementById("chart");
    element.style.WebkitTransitionDuration = "6s";
    element.style.webkitTransform = `rotate(${randomAngle}deg)`;
    element.style.transitionTimingFunction = "cubic-bezier(.14,.64,0,1)";
    setTimeout(() => {
        isSpinning = false;
        chosenName = getPersonFromAngle(randomAngle % 360);
        let percentage =
            explodedData.filter((name) => name === chosenName).length /
            explodedData.length;
        celebrate(chosenName, getComment(percentage));
    }, 7000);
}

function celebrate(name, comment) {
    document.getElementById("name").innerText = name.split("|")[0];
    document.getElementById("celebration-comment").innerText = comment;
    isCelebrating = true;
    document.getElementById("celebrate").style.display = "flex";
    fireworksContainer = document.querySelector(".fireworks-container");
    fireworks = new Fireworks(fireworksContainer, {
        delay: { min: 10, max: 100 },
        acceleration: 1,
        opacity: 1,
        explosion: 10,
        gravity: 1,
        traceSpeed: 5,
    });
    fireworks.start();
}

function getPeople() {
    return data.filter((person) => {
        return parseInt(person.name.split("|")[1]) === selectedTeam;
    });
}

function getFilteredPeople() {
    return getPeople().filter((person) => {
        return !deferredPeople.includes(person.name.split("|")[0]);
    });
}

function selectTeam(element) {
    newSelectedTeam = parseInt(element.getAttribute("index"));
}

function saveData() {
    localStorage.setItem(
        `people`,
        data.map((person) =>
            person.name.includes("|")
                ? person.name
                : person.name + "|" + selectedTeam
        )
    );
    data.forEach((person) => {
        localStorage.setItem(
            person.name.includes("|")
                ? person.name
                : person.name + "|" + selectedTeam,
            person.weight < 0 ? -1 : person.weight
        );
    });
}

function saveTeams() {
    localStorage.setItem("teams", teams);
    localStorage.setItem("selectedTeam", selectedTeam);
}

function migrate() {
    let people = localStorage.getItem(`people`);
    let newPeople = [];
    if (people != null) {
        people.split(",").forEach((person) => {
            if (!person.includes("|")) {
                let weight = parseInt(localStorage.getItem(person));
                localStorage.removeItem(person);
                localStorage.setItem(person + "|0", weight);
                newPeople.push(person + "|0");
            } else {
                newPeople.push(person);
            }
        });
    }
    localStorage.setItem("people", newPeople);
}

function loadData() {
    let people = localStorage.getItem(`people`);
    if (people != null) {
        data = people.split(",").map((person) => {
            return {
                name: person,
                weight: 0,
            };
        });
        data.forEach((person) => {
            person.weight = parseInt(localStorage.getItem(person.name));
        });
    }
}

function loadTeams() {
    let localTeams = localStorage.getItem(`teams`);
    let fetchedTeam = localStorage.getItem("selectedTeam");
    if (fetchedTeam) {
        selectedTeam = parseInt(fetchedTeam);
    } else {
        selectedTeam = 0;
    }
    if (localTeams) {
        teams = localTeams.split(",");
    }
}

function openEditor() {
    closeOptions();
    isEditing = true;
    document.getElementById("editor").style.display = "unset";
}
function openOptions() {
    closeEditor();
    isEditing = true;
    document.getElementById("options").style.display = "unset";
}

function closeEditor() {
    isEditing = false;
    document.getElementById("editor").style.display = "none";
}

function closeOptions() {
    isEditing = false;
    document.getElementById("options").style.display = "none";
}

function deferPerson(obj) {
    let person = obj.parentElement.childNodes[1].value;
    if (deferredPeople.includes(person)) {
        deferredPeople = deferredPeople.filter((p) => {
            return p !== person;
        });
    } else {
        deferredPeople.push(obj.parentElement.childNodes[1].value);
    }
    load();
}

function insertField(name = undefined, weight = undefined) {
    let span = document.createElement("span");
    let isDeferred = deferredPeople.includes(name);
    span.classList.toggle("editor-field");
    span.innerHTML = `
    <input class="input-name" type="text" name="" id="" value="${
        name ? name : ""
    }" />
    <input class="input-weight" type="number" name="" id="" value="${
        weight != undefined ? weight : ""
    }" />

    <button onclick="deferPerson(this)" title="${
        name + " is " + (isDeferred ? "back" : "away")
    }" style="background-color:var(--window);color:rgb(75, 107, 220);width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="${
        isDeferred ? "fa fa-sun-o" : "fa fa-moon-o"
    }"></i></button>
    <button onclick="deleteField(this)" title="Delete person" style="background-color:var(--window);color:red;width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="fa fa-trash"></i></button>`;
    document.getElementById("fields").append(span);
}

function insertTeam(name = undefined, index = undefined) {
    let span = document.createElement("span");
    span.classList.toggle("editor-field");
    span.innerHTML = `
    <input class="input-name" type="text" name="" id="" value="${
        name ? name : ""
    }" />
    <input class="team-selector" type="radio" name="team" value="Select" onclick="selectTeam(this);" index="${index}" ${
        index == selectedTeam ? "checked" : ""
    }>
    <button onclick="deleteTeam(this)" title="Delete team" style="background-color:var(--window);color:red;width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="fa fa-trash"></i></button>`;
    document.getElementById("teams").append(span);
}

function deleteField(element) {
    element.parentElement.remove();
}

function saveChanges() {
    isEditing = false;
    let newData = [];
    document.querySelectorAll("#editor span").forEach((span) => {
        newData.push({
            name: span.childNodes[1].value,
            weight: span.childNodes[3].value,
        });
    });
    data = data.filter((person) => {
        return parseInt(person.name.split("|")[1]) != selectedTeam;
    });
    data.push(...newData);
    saveData();
    load();
    document.getElementById("editor").style.display = "none";
}

function saveTeamChanges() {
    isEditing = false;
    let newData = [];
    document.querySelectorAll("#options span").forEach((span) => {
        newData.push(span.childNodes[1].value);
    });
    selectedTeam = newSelectedTeam;
    teams = newData;
    saveTeams();
    load();
    document.getElementById("options").style.display = "none";
}

function commitResult() {
    for (let i = 0; i < data.length; i++) {
        if (data[i].weight >= 0) {
            data[i].weight += data[i].weight >= 5 ? 2 : 1;
        }
        if (data[i].name === chosenName) {
            data[i].weight = 0;
        }
    }
    saveData();
    stopCelebrate();
}

function stopCelebrate() {
    document.getElementById("celebrate").style.display = "none";
    isCelebrating = false;

    fireworks.stop();
    document.querySelector(".fireworks-container>canvas").remove();
    load();
}

document.getElementById("chart").addEventListener("mousedown", () => {
    if (!isSpinning && !isCelebrating && !isEditing) {
        randomize();
    }
});
let localDarkMode = localStorage.getItem("darkMode");
let isDarkMode =
    localDarkMode === undefined
        ? false
        : localDarkMode === "true"
        ? true
        : false;
if (isDarkMode) {
    setDarkMode();
    document.getElementById("darkmode-toggle").checked = true;
}
function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    if (isDarkMode) {
        setDarkMode();
    } else {
        setLightMode();
    }
}

function setDarkMode() {
    localStorage.setItem(`darkMode`, true);
    let root = document.querySelector(":root");

    root.style.setProperty("--dark-color", "hsl(0, 0%, 0%)");
    root.style.setProperty("--shift-color", "hsl(0, 0%, 15%)");
    root.style.setProperty("--window", "hsl(0, 0%, 20%)");
    root.style.setProperty("--window-backdrop", "hsl(0, 0%, 15%)");
    root.style.setProperty("--window-backdrop-dark", "hsl(0, 0%, 10%)");
    root.style.setProperty("--light-color", "hsl(0, 0%, 25%)");
    root.style.setProperty("--color", "#25A");
    root.style.setProperty("--med-color", "#49628c");
    root.style.setProperty("--window-text", "#AAC");
    root.style.setProperty("--version-color", "#AAC");
}

function setLightMode() {
    localStorage.setItem(`darkMode`, false);
    let root = document.querySelector(":root");

    root.style.setProperty("--dark-color", "hsl(11, 100%, 59%)");
    root.style.setProperty("--shift-color", "hsl(36, 100%, 79%)");
    root.style.setProperty("--window", "hsl(0, 0%, 100%)");
    root.style.setProperty("--window-backdrop", "hsl(0, 0%, 90%)");
    root.style.setProperty("--window-backdrop-dark", "hsl(0, 0%, 85%)");
    root.style.setProperty("--light-color", "hsl(11, 100%, 88%)");
    root.style.setProperty("--color", "hsl(11, 100%, 50%)");
    root.style.setProperty("--med-color", "hsl(11, 100%, 73%)");
    root.style.setProperty("--window-text", "black");
    root.style.setProperty("--version-color", "hsl(11, 100%, 50%)");
}
