function load() {
    migrate();
    loadConfig();
    let teamName = config.teams[config.activeTeam]?.name;
    let teamPalette = config.teams[config.activeTeam]?.palette;
    document.querySelector("h1").innerText = teamName ? teamName : "No Teams";
    document.querySelectorAll("#editor span").forEach((element) => {
        element.remove();
    });
    document.querySelectorAll("#options span").forEach((element) => {
        element.remove();
    });
    getPeople().forEach((person) => {
        insertField(person);
    });
    config.teams.forEach((team, index) => {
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
                        name: person.name.length > 8 ? (person.name.substring(0,8) + '...') : person.name,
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
            colorCounter += 1 / getFilteredPeople().length;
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
            let fontSize = 2
            getFilteredPeople().forEach((person) => {
                if (person.name === d.data.name) {
                    if (person.weight * anglePerSegment <= 10) {
                        fontSize = 1
                    }
                }
            });
            return `${fontSize}em`;
        })
        .text((d) => {
            return d.data.weight > 0 ? d.data.name : "";
        });

    let element = document.getElementById("chart");
    element.style.WebkitTransitionDuration = "0s";
    element.style.webkitTransform = "rotate(0deg)";
    element.style.transitionDuration = "0s";
    element.style.transform = "rotate(0deg)";

    let paletteColours = genPalette(teamPalette);
    let paths = document.querySelectorAll("#chart>svg>g>g>path");
    paths.forEach((path, i) => {
        let index = i % paletteColours.length;
        if (i === paths.length - 1 && index === 0) {
            path.style = `fill: ${paletteColours[1]}`;
        } else {
            path.style = `fill: ${paletteColours[index]}`;
        }
    });

    let root = document.querySelector(":root");
    root.style.setProperty("--team-color", paletteColours[0]);
    if (!config.darkMode) {
        root.style.setProperty("--dark-color", "var(--team-color)");
    }
}

function getPersonFromAngle(angle) {
    segmentNumber = Math.floor(((angle + 270) % 360) / anglePerSegment);
    return explodedData[segmentNumber];
}

function randomize() {
    isSpinning = true;
    let randomAngle = Math.floor(Math.random() * 360 + 3000);
    let element = document.getElementById("chart");
    element.style.WebkitTransitionDuration = "6s";
    element.style.webkitTransform = `rotate(${randomAngle}deg)`;
    element.style.webkitTransitionTimingFunction = "cubic-bezier(.14,.64,0,1)";
    element.style.transitionDuration = "6s";
    element.style.transform = `rotate(${randomAngle}deg)`;
    element.style.transitionTimingFunction = "cubic-bezier(.14,.64,0,1)";
    
    setTimeout(() => {
        isSpinning = false;
        chosenName = getPersonFromAngle(randomAngle % 360);
        let percentage =
            explodedData.filter((name) => name === chosenName).length /
            explodedData.length;
        celebrate(chosenName);
    }, 7000);
}

function celebrate(name) {
    document.getElementById("name").innerText = name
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
    let people = config.teams[config.activeTeam]?.people;
    return people ? people : [];
}

function getFilteredPeople() {
    return getPeople().filter(person => !person.isAway );
}

function selectTeam(element) {
    newSelectedTeam = parseInt(element.getAttribute("index"));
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
    config.teams[config.activeTeam].people.forEach(p => {
        if (p.name === person) {
            p.isAway = !p.isAway
        }
    })
    save()
    load();
}

function insertField(person) {
    let span = document.createElement("span");
    
    if (!person) {
        person = {
            name:"New Person",
            weight: 0,
            isAway: false
        }
    }

    span.classList.toggle("editor-field");
    span.innerHTML = `
    <input class="input-name" type="text" name="" id="" value="${
        person.name ? person.name : ""
    }" />
    <input class="input-weight" type="number" name="" id="" value="${
        person.weight != undefined ? person.weight : ""
    }" />

    <button onclick="deferPerson(this)" title="${
        person.name + " is " + (person.isAway ? "back" : "away")
    }" style="background-color:var(--window);color:rgb(75, 107, 220);width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="${
        person.isAway ? "fa fa-sun-o" : "fa fa-moon-o"
    }"></i></button>
    <button onclick="deleteField(this)" title="Delete person" style="background-color:var(--window);color:red;width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="fa fa-trash"></i></button>`;
    document.getElementById("fields").append(span);
}

function insertTeam(team = undefined, index = undefined) {
    let span = document.createElement("span");
    span.classList.toggle("editor-field");
    let teamName = team?.name ? team.name : "";
    let teamPalette = team?.palette !== undefined ? team.palette : 210;
    span.innerHTML = `
    <input class="input-name" type="text" name="" id="" loadedas="${teamName}" value="${teamName}" />
    <input class="team-selector" type="radio" name="team" value="Select" onclick="selectTeam(this);" index="${index}" ${
        index == config.activeTeam ? "checked" : ""
    }>
    <span class='colour-picker colour-picker-${index}' palette="${teamPalette}" style="background:${genPickerGradient(teamPalette)} !important; ">
        <span class='colours'>
            <span class='colour' colour='210'></span>
            <span class='colour' colour='150'></span>
            <span class='colour' colour='0'></span>
            <span class='colour' colour='330'></span>
            <span class='colour' colour='30'></span>
            <span class='colour' colour='270'></span>
        </span>
    </span>
    <button onclick="deleteTeam(this)" title="Delete team" style="background-color:var(--window);color:red;width:unset;margin-left:1rem;"><i style="transform: scale(2);" class="fa fa-trash"></i></button>`;    
    document.getElementById("teams").append(span);
    document.querySelectorAll(`.colour-picker-${index}`).forEach(e => e.addEventListener("mousedown", () => {
        e.classList.toggle("selected")
    }));
    document.querySelectorAll(`.colour-picker-${index} .colour`).forEach(e => {
        let hue = parseInt(e.getAttribute('colour'));
        e.style.background = genPickerGradient(hue);
        e.addEventListener("mousedown", () => {
            let colourPicker = e.parentElement.parentElement;
            colourPicker.setAttribute("palette", hue);
            colourPicker.style.background = e.style.background;
        })
    })
}

function deleteField(element) {
    element.parentElement.remove();
}

function deleteTeam(element) {
    let parent = element.parentElement;
    parent.classList.toggle("deleted-team");
    parent.setAttribute("deleted", true)
}

function saveChanges() {
    isEditing = false;
    let newPeople = [];
    document.querySelectorAll("#editor span").forEach((span) => {
        newPeople.push({
            name: span.childNodes[1].value,
            weight: parseInt(span.childNodes[3].value),
            isAway: false
        });
    });
    config.teams[config.activeTeam].people = newPeople
    save();
    load();
    document.getElementById("editor").style.display = "none";
}

function saveTeamChanges() {
    isEditing = false;

    let teamMap = {};
    config.teams.forEach(team => teamMap[team.name] = team);
    
    document.querySelectorAll("#options span.editor-field").forEach((span) => {
        let inputElement = span.childNodes[1];
        let colourPicker = span.childNodes[5];
        let newName = inputElement.value;
        let loadedAs = inputElement.getAttribute("loadedas");
        let palette = parseInt(colourPicker.getAttribute("palette"));
        let deleted = span.getAttribute("deleted") === 'true';
        if (deleted && loadedAs !== "") {
            delete teamMap[loadedAs];
            return;
        }
        if (loadedAs === "") {
            teamMap[newName] = createTeam(newName, parseInt(palette));
        } else {
            teamMap[loadedAs].name = newName;
            teamMap[loadedAs].palette = palette;
        }
    });
    config.teams = Object.values(teamMap);
    config.activeTeam = Math.min(config.teams.length - 1, newSelectedTeam);
    save();
    load();
    document.getElementById("options").style.display = "none";
}

function commitResult() {
    config.teams[config.activeTeam].people.forEach(p => {
        if (p.weight >= 0) {
            p.weight += p.weight >= 5 ? 2 : 1;
        }
        if (p.name === chosenName) {
            p.weight = 0;
        }
    })
    save();
    stopCelebrate();
}

function stopCelebrate() {
    document.getElementById("celebrate").style.display = "none";
    isCelebrating = false;

    fireworks.stop();
    document.querySelector(".fireworks-container>canvas").remove();
    load();
}

function toggleDarkMode() {
    config.darkMode = !config.darkMode
    if (config.darkMode) {
        setDarkMode();
    } else {
        setLightMode();
    }
}

function genPickerGradient(hue) {
    let palette = genPalette(hue);
    return `linear-gradient(90deg, ${palette[0]} 33%, ${palette[1]} 33%, ${palette[1]} 66%, ${palette[2]} 66%)`
}

function genPalette(hue) {
    return [-10, 10, 50, 0, 20, 60].map(rot => `hsl(${hue + rot}, 75%, 53%)`) 
}
