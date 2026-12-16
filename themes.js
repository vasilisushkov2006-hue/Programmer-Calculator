function changeTheme(theme) {

    document.body.className =
    theme;

    localStorage.setItem(
    "theme",
    theme
    );
}

function loadTheme() {

    const savedTheme =
    localStorage.getItem("theme")

    || "cyber";

    document.body.className =
    savedTheme;
}