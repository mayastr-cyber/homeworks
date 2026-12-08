/* =====================================================================
   Maya Jungle - index.js
   All the functionality of the site: variables, functions and events.
   ===================================================================== */


/* ---------- 1. Data: the list of animals ----------
   Each animal is an object. Instead of writing 8 cards in the HTML,
   we keep the data in one array and build the cards with a loop. */
var animals = [
    { name: "Cat",     key: "c", image: "images/cat.jpg",     sound: "sounds/cat.mp3",     emoji: "🐱", fact: "Cats sleep about 15 hours a day." },
    { name: "Dolphin", key: "d", image: "images/dolphin.jpg", sound: "sounds/dolphin.mp3", emoji: "🐬", fact: "Dolphins call each other by unique whistles." },
    { name: "Horse",   key: "h", image: "images/horse.jpg",   sound: "sounds/horse.mp3",   emoji: "🐴", fact: "Horses can sleep standing up." },
    { name: "Owl",     key: "o", image: "images/owl.jpg",     sound: "sounds/owl.mp3",     emoji: "🦉", fact: "Owls can turn their heads 270 degrees." },
    { name: "Rooster", key: "r", image: "images/rooster.jpg", sound: "sounds/rooster.mp3", emoji: "🐓", fact: "Roosters crow even before the sun comes up." },
    { name: "Goat",    key: "g", image: "images/goat.jpg",    sound: "sounds/goat.mp3",    emoji: "🐐", fact: "Goats have rectangular pupils." },
    { name: "Bee",     key: "b", image: "images/bee.jpg",     sound: "sounds/bee.mp3",     emoji: "🐝", fact: "A bee's wings beat about 200 times a second." },
    { name: "Pig",     key: "p", image: "images/pig.jpg",     sound: "sounds/pig.mp3",     emoji: "🐷", fact: "Pigs are smarter than dogs." }
];


/* ---------- 2. Global variables ---------- */
var grid = document.getElementById("jungleGrid");
var infoText = document.getElementById("infoText");
var counterElement = document.getElementById("counter");
var musicBtn = document.getElementById("musicBtn");
var randomBtn = document.getElementById("randomBtn");

var soundsPlayed = 0;   // how many animal sounds were played

// background music (loops forever, lower volume so the animals are heard)
var backgroundMusic = new Audio("sounds/background.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = 0.3;
var musicOn = false;


/* ---------- 3. Build the animal cards ----------
   A for loop runs over the animals array and creates a card for each one. */
function createCards() {
    for (var i = 0; i < animals.length; i++) {
        var animal = animals[i];

        // the card is a <button>, so it also works with the keyboard (Tab + Enter)
        var card = document.createElement("button");
        card.className = "animal-card " + animal.key;
        card.type = "button";
        card.setAttribute("data-key", animal.key);

        card.innerHTML =
            '<span class="key-badge">' + animal.key.toUpperCase() + "</span>" +
            '<img src="' + animal.image + '" alt="' + animal.name + '">' +
            "<h2>" + animal.name + "</h2>";

        // if the image file is missing - show the emoji instead of a broken image
        addImageFallback(card, animal);

        // click event: "this" is the card that was clicked
        card.addEventListener("click", function () {
            var key = this.getAttribute("data-key");
            playAnimal(key);
        });

        grid.appendChild(card);
    }
}

/* replaces a broken image with a big emoji */
function addImageFallback(card, animal) {
    var img = card.querySelector("img");
    img.addEventListener("error", function () {
        var fallback = document.createElement("div");
        fallback.className = "emoji-fallback";
        fallback.innerHTML = animal.emoji;
        img.replaceWith(fallback);
    });
}


/* ---------- 4. Find an animal by its key ----------
   Returns the animal object, or null if no animal uses this key. */
function findAnimal(key) {
    for (var i = 0; i < animals.length; i++) {
        if (animals[i].key === key) {
            return animals[i];
        }
    }
    return null;
}


/* ---------- 5. Play an animal (sound + animation + info) ---------- */
function playAnimal(key) {
    var animal = findAnimal(key);

    if (animal === null) {
        // a key that doesn't belong to any animal
        infoText.innerHTML = 'No animal uses the key "' + key.toUpperCase() + '". Try one of the keys on the cards!';
        return;
    }

    makeSound(animal);
    cardAnimation(animal.key);
    updateInfo(animal);
    startMusic();   // first interaction also starts the background music (if the browser blocked it)
}

/* plays the animal's sound file */
function makeSound(animal) {
    var audio = new Audio(animal.sound);   // Audio object, created with the Audio constructor
    audio.play().catch(function () {
        console.log("Sound file not found: " + animal.sound);
    });
}

/* updates the info panel and the counter */
function updateInfo(animal) {
    soundsPlayed++;
    counterElement.innerHTML = soundsPlayed;
    infoText.innerHTML = animal.emoji + " <strong>" + animal.name + "</strong> - " + animal.fact;
}


/* ---------- 6. Card animation ---------- */
function cardAnimation(key) {
    var activeCard = document.querySelector("." + key);

    // (a) like in class: add a CSS class and remove it after a short delay
    activeCard.classList.add("pressed");
    setTimeout(function () {
        activeCard.classList.remove("pressed");
    }, 200);

    /* ********************************************************************
       ELEMENT NOT LEARNED IN CLASS:  element.animate()  (Web Animations API)
       ------------------------------------------------------------------
       animate() runs an animation directly from JavaScript, without
       writing @keyframes in the CSS file.
       It receives two arguments:
         1. keyframes - an array of styles the element moves through
                        (here: rotate left, right and back = a "shake")
         2. options   - how long the animation takes (duration in ms),
                        the speed curve (easing) and more.
       ******************************************************************** */
    activeCard.animate(
        [
            { transform: "rotate(0deg)" },
            { transform: "rotate(-6deg)" },
            { transform: "rotate(6deg)" },
            { transform: "rotate(-3deg)" },
            { transform: "rotate(0deg)" }
        ],
        {
            duration: 400,
            easing: "ease-in-out"
        }
    );
}


/* ---------- 7. Keyboard events ----------
   The listener is on the whole document, so a key press works anywhere on the page. */
document.addEventListener("keydown", function (event) {
    // ignore held-down keys (auto repeat)
    if (event.repeat) {
        return;
    }

    var key;
    // event.code works even when the keyboard is in Hebrew ("KeyL" = the L key)
    if (event.code && event.code.indexOf("Key") === 0) {
        key = event.code.charAt(3).toLowerCase();
    } else {
        key = event.key.toLowerCase();
    }

    // only letters are checked - other keys (Tab, Enter, arrows...) are ignored
    if (key.length === 1 && key >= "a" && key <= "z") {
        playAnimal(key);
    }
});


/* ---------- 8. Background music ---------- */

/* tries to start the music.
   Browsers block sound before the user interacts with the page,
   so if play() fails we wait for the first click / key press. */
function startMusic() {
    if (musicOn) {
        return;
    }
    backgroundMusic.play()
        .then(function () {
            musicOn = true;
            updateMusicButton();
        })
        .catch(function () {
            // blocked by the browser - will start on the first interaction
            console.log("Autoplay blocked - music will start after the first click.");
        });
}

function stopMusic() {
    backgroundMusic.pause();
    musicOn = false;
    updateMusicButton();
}

function updateMusicButton() {
    if (musicOn) {
        musicBtn.innerHTML = "🔊 Music on";
    } else {
        musicBtn.innerHTML = "🔇 Music off";
    }
}

// music button: turns the music on / off
musicBtn.addEventListener("click", function () {
    if (musicOn) {
        stopMusic();
    } else {
        startMusic();
    }
});


/* ---------- 9. Random animal button ---------- */
randomBtn.addEventListener("click", function () {
    var randomIndex = Math.floor(Math.random() * animals.length);
    playAnimal(animals[randomIndex].key);
});


/* ---------- 10. Start ---------- */
createCards();

// when the page finishes loading - try to play the background music
window.addEventListener("load", startMusic);

// if the browser blocked it, start it on the first click anywhere on the page
document.addEventListener("click", startMusic, { once: true });
