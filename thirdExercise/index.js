/* =====================================================================
   Maya Jungle - index.js
   Features:
   1. Animal sounds - by mouse click or keyboard letter
   2. Background music with play / pause button and volume slider
   3. Animal Recorder - record the animals you play and play them back as a "song"
   4. List of the last sounds that were played
   ===================================================================== */


/* ===================== 1. Data ===================== */

/* every animal is an object; the keys of the object are the keyboard letters */
var animals = {
    c: { name: "Cat",     emoji: "🐱" },
    d: { name: "Dolphin", emoji: "🐬" },
    h: { name: "Horse",   emoji: "🐴" },
    o: { name: "Owl",     emoji: "🦉" },
    r: { name: "Rooster", emoji: "🐓" },
    g: { name: "Goat",    emoji: "🐐" },
    b: { name: "Bee",     emoji: "🐝" },
    p: { name: "Pig",     emoji: "🐷" }
};

var MAX_HISTORY = 5;     // how many items the "last sounds" list shows


/* ===================== 2. Elements from the HTML ===================== */
var animalsContainer = document.getElementById("animalsContainer");
var musicBtn = document.getElementById("musicBtn");
var volumeSlider = document.getElementById("volumeSlider");
var historyList = document.getElementById("historyList");

var recorderMessage = document.getElementById("recorderMessage");
var recCount = document.getElementById("recCount");
var recDot = document.getElementById("recDot");
var recordBtn = document.getElementById("recordBtn");
var playRecBtn = document.getElementById("playRecBtn");
var clearRecBtn = document.getElementById("clearRecBtn");


/* ===================== 3. State variables ===================== */
var soundHistory = [];           // names of the last animals that were played
var isRecording = false;    // is the recorder on?
var recordStart = 0;        // the time (ms) when the recording started
var recording = [];         // the song: [{ key: "c", time: 0 }, { key: "o", time: 650 }, ...]


/* ===================== 4. Building the page ===================== */

/* small helpers that build the file path from the animal's name */
function imagePath(animal) {
    return "images/" + animal.name.toLowerCase() + ".jpg";
}

function soundPath(animal) {
    return "sounds/" + animal.name.toLowerCase() + ".mp3";
}

/* creates one round "bubble" for every animal (for...in loop over the object) */
function buildAnimals() {
    for (var key in animals) {
        var animal = animals[key];

        var bubble = document.createElement("button");
        bubble.type = "button";
        bubble.className = "animal";
        bubble.id = "animal-" + key;
        bubble.setAttribute("data-key", key);

        bubble.innerHTML =
            '<div class="photo"><img src="' + imagePath(animal) + '" alt="' + animal.name + '"></div>' +
            '<span class="name">' + animal.name + "</span>" +
            '<span class="tag">' + key.toUpperCase() + "</span>";

        showEmojiIfImageMissing(bubble, animal);

        bubble.addEventListener("click", function () {
            handleAnimal(this.getAttribute("data-key"));
        });

        animalsContainer.appendChild(bubble);
    }
}

/* if an image file is missing, the emoji is shown instead of a broken image */
function showEmojiIfImageMissing(bubble, animal) {
    var img = bubble.querySelector("img");
    img.addEventListener("error", function () {
        img.parentElement.innerHTML = animal.emoji;
    });
}


/* ===================== 5. Main logic ===================== */

/* called on every click / key press */
function handleAnimal(key) {
    if (!(key in animals)) {
        return;   // not one of our letters
    }

    playAnimal(key);

    if (isRecording) {
        saveNote(key);
    }

    playMusic();   // the first interaction also starts the music (see section 7)
}

/* plays the sound, highlights the bubble and adds it to the history list */
function playAnimal(key) {
    playSound(key);
    highlight(key, "playing", 400);
    addToHistory(animals[key]);
}

function playSound(key) {
    var audio = new Audio(soundPath(animals[key]));
    audio.play().catch(function () {
        console.log("Sound file is missing: " + soundPath(animals[key]));
    });
}

/* adds a CSS class to a bubble and removes it after "time" milliseconds */
function highlight(key, className, time) {
    var bubble = document.getElementById("animal-" + key);
    bubble.classList.add(className);
    setTimeout(function () {
        bubble.classList.remove(className);
    }, time);
}


/* ===================== 6. History list ===================== */
function addToHistory(animal) {
    soundHistory.unshift(animal.emoji + " " + animal.name);   // add to the beginning

    if (soundHistory.length > MAX_HISTORY) {
        soundHistory.pop();                                    // remove the oldest
    }

    // rebuild the <ol> list
    historyList.innerHTML = "";
    for (var i = 0; i < soundHistory.length; i++) {
        var item = document.createElement("li");
        item.innerHTML = soundHistory[i];
        historyList.appendChild(item);
    }
}


/* ===================== 7. Background music ===================== */
var music = new Audio("sounds/background.mp3");
music.loop = true;
music.volume = volumeSlider.value / 100;

function playMusic() {
    if (!music.paused) {
        return;   // already playing
    }
    music.play()
        .then(function () {
            musicBtn.innerHTML = "❚❚";
        })
        .catch(function () {
            // browsers block sound until the user clicks the page - it will start on the first click
            console.log("Music is waiting for the first click.");
        });
}

function pauseMusic() {
    music.pause();
    musicBtn.innerHTML = "▶";
}

musicBtn.addEventListener("click", function (event) {
    event.stopPropagation();   // don't let the "first click" listener start it again
    if (music.paused) {
        playMusic();
    } else {
        pauseMusic();
    }
});

/* the "input" event fires every time the slider moves */
volumeSlider.addEventListener("input", function () {
    music.volume = this.value / 100;
});


/* ===================== 8. Animal Recorder ===================== */

function startRecording() {
    isRecording = true;
    recording = [];
    recordStart = Date.now();          // Date.now() = the current time in milliseconds
    recDot.classList.add("on");
    recordBtn.innerHTML = "⏹ Stop";
    playRecBtn.disabled = true;
    recorderMessage.innerHTML = "Recording... play some animals!";
    updateCount();
}

function stopRecording() {
    isRecording = false;
    recDot.classList.remove("on");
    recordBtn.innerHTML = "⏺ Record";

    if (recording.length === 0) {
        recorderMessage.innerHTML = "Nothing was recorded. Try again!";
    } else {
        recorderMessage.innerHTML = "Done! Press play to hear your song.";
        saveRecording();
    }
    updateButtons();
}

/* saves one animal + the time that passed since the recording started */
function saveNote(key) {
    recording.push({
        key: key,
        time: Date.now() - recordStart
    });
    updateCount();
}

/* plays the whole song: every animal is scheduled at its own time with setTimeout */
function playRecording() {
    if (recording.length === 0) {
        return;
    }
    recorderMessage.innerHTML = "🎶 Playing your song...";

    for (var i = 0; i < recording.length; i++) {
        scheduleNote(recording[i]);
    }

    // when the last animal is played - show a message
    var lastTime = recording[recording.length - 1].time;
    setTimeout(function () {
        recorderMessage.innerHTML = "That was your song! Record a new one or play it again.";
    }, lastTime + 800);
}

/* a separate function, so every setTimeout gets its own note */
function scheduleNote(note) {
    setTimeout(function () {
        playAnimal(note.key);
    }, note.time);
}

function clearRecording() {
    recording = [];
    localStorage.removeItem("mayaJungleSong");
    updateCount();
    updateButtons();
    recorderMessage.innerHTML = "Recording deleted.";
}

function updateCount() {
    recCount.innerHTML = recording.length;
}

/* the play / clear buttons work only when there is a recording */
function updateButtons() {
    var empty = (recording.length === 0);
    playRecBtn.disabled = empty;
    clearRecBtn.disabled = empty;
}

recordBtn.addEventListener("click", function () {
    if (isRecording) {
        stopRecording();
    } else {
        startRecording();
    }
});

playRecBtn.addEventListener("click", playRecording);
clearRecBtn.addEventListener("click", clearRecording);


/* *********************************************************************
   ELEMENT NOT LEARNED IN CLASS:  localStorage  (+ JSON)
   ---------------------------------------------------------------------
   localStorage lets the website save data inside the user's browser.
   The data stays there even after the page is closed or refreshed.
   - localStorage.setItem(name, value)  -> saves a value
   - localStorage.getItem(name)         -> reads it back (null if missing)
   - localStorage.removeItem(name)      -> deletes it
   localStorage can save only text, so the recording (an array of
   objects) is turned into text with JSON.stringify, and back into an
   array with JSON.parse.
   Here it is used so the user's song is still there after a refresh.
   ********************************************************************* */
function saveRecording() {
    localStorage.setItem("mayaJungleSong", JSON.stringify(recording));
}

function loadRecording() {
    var saved = localStorage.getItem("mayaJungleSong");
    if (saved !== null) {
        recording = JSON.parse(saved);
        recorderMessage.innerHTML = "Your last song was saved. Press play to hear it!";
    }
    updateCount();
    updateButtons();
}


/* ===================== 9. Keyboard ===================== */
document.addEventListener("keydown", function (event) {
    if (event.repeat) {
        return;   // ignore a key that is held down
    }

    // event.code ("KeyC") works even when the keyboard is set to Hebrew
    var key = "";
    if (event.code.indexOf("Key") === 0) {
        key = event.code.charAt(3).toLowerCase();
    }

    handleAnimal(key);
});


/* ===================== 10. Start ===================== */
buildAnimals();
loadRecording();

window.addEventListener("load", playMusic);                    // try to play when the page loads
document.addEventListener("click", playMusic, { once: true }); // or on the first click
