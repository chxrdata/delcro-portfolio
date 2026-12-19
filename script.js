const body = document.body

let isSmallScreen = false;
if (window.innerWidth <= 767) {
    isSmallScreen = true;
}
let isMobile = false;
if (window.matchMedia("(any-hover:none)").matches) {
    isMobile = true;
}
if (!(localStorage.getItem("viewPreference"))) {
    localStorage.setItem("viewPreference", "tree");
};

let inApplication = false
if (localStorage.getItem("application") !== null && localStorage.getItem("application") !== '') {
    inApplication = true;
}

// custom application popup

if (inApplication) {

    let applicationName

    switch (localStorage.getItem("application")) {
        case "acrylicize":
            applicationName = 'Acrylicize';
            break;
        case "gensler":
            applicationName = 'Gensler';
            break;
        case "viacollective":
            applicationName = 'Via Collective';
            break;
        case "cgpartners":
            applicationName = 'C&G Partners';
            break;
    }

    let exitBtn = document.createElement('a');
    exitBtn.classList.add('exit-btn');
    exitBtn.innerText = `You are viewing the portfolio for ${applicationName}. View the full portfolio here.`
    exitBtn.href = "/index.html"

    body.appendChild(exitBtn);

}