let config = {
    teams: [createTeam("Default Team")],
    activeTeam: 0,
    darkMode: true,
}

function save() {
    localStorage.setItem(`config`, JSON.stringify(config))
}

function loadConfig() {
    config = JSON.parse(localStorage.getItem(`config`))
}

function createTeam(name, hue = 210) {
    return {
        name: name,
        palette: hue,
        people: [
            {
                name: "Example Person 1",
                weight: 1,
                isAway: false
            },
            {
                name: "Example Person 2",
                weight: 2,
                isAway: false
            },
        ]
    }
}

function migrate() {
    const currentData = localStorage.getItem(`config`)
    if (currentData) return;
    // migrate from v2 format
    let localDarkMode = localStorage.getItem("darkMode");
    if (localDarkMode) {
        localStorage.removeItem(`darkMode`)
        let isDarkMode =
            localDarkMode === undefined
                ? false
                : localDarkMode === "true";
        config.darkMode = isDarkMode;
    }

    let teamData = []
    let localTeams = localStorage.getItem(`teams`);
    let fetchedTeam = localStorage.getItem("selectedTeam");
    if (fetchedTeam) {
        config.activeTeam = parseInt(fetchedTeam);
    } else {
        config.activeTeam = 0;
    }
    if (localTeams) {
        teamData = localTeams.split(",");
    }
    config.teams = teamData.map(t => {
        let team = createTeam(t);
        team.people = [];
        return team;
    });

    let people = localStorage.getItem(`people`);
    let peopleData = []
    if (people != null) {
        peopleData = people.split(",").map((person) => {
            return {
                name: person,
                weight: 0,
            };
        });
        peopleData.forEach((person) => {
            person.weight = parseInt(localStorage.getItem(person.name));
        });
    }
    peopleData.forEach(p => {
        let personTeam = p.name.split('|')
        let team = parseInt(personTeam[1])
        config.teams[team].people.push({
            name: personTeam[0],
            weight: p.weight,
            isAway: false
        })
    })
    
    localStorage.clear();
    save()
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
    config.teams = teams;
    config.activeTeam = selectedTeam;
    save();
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
    loadConfig();
    teams = config.teams;
    selectedTeam = config.activeTeam;
}

function setDarkMode() {
    config.darkMode = true;
    save();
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
    config.darkMode = false;
    save();
    let root = document.querySelector(":root");

    root.style.setProperty("--dark-color", "var(--team-color)");
    root.style.setProperty("--shift-color", "hsl(0, 0%, 74%)");
    root.style.setProperty("--window", "hsl(0, 0%, 100%)");
    root.style.setProperty("--window-backdrop", "hsl(0, 0%, 90%)");
    root.style.setProperty("--window-backdrop-dark", "hsl(0, 0%, 85%)");
    root.style.setProperty("--light-color", "color-mix(in srgb, white, var(--med-color))");
    root.style.setProperty("--color", "var(--team-color)");
    root.style.setProperty("--med-color", "color-mix(in srgb, white, var(--team-color))");
    root.style.setProperty("--window-text", "black");
    root.style.setProperty("--version-color", "var(--team-color)");
}