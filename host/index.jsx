if (app.name === "Adobe Premiere Pro") {
    $.evalFile(new File($.fileName).parent.fsName + "/premiere.jsx");
} else {
    $.evalFile(new File($.fileName).parent.fsName + "/ae.jsx");
}
