const textDisplay = document.getElementById("text-display");
const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");

const finalWpm = document.getElementById("final-wpm");
const finalAccuracy = document.getElementById("final-accuracy");
const bestWpmDisplay = document.getElementById("best-wpm");

const result = document.getElementById("result");
const restartBtn = document.getElementById("restart-btn");
const tryAgainBtn = document.getElementById("try-again-btn");
const timeButtons = document.querySelectorAll(".time-btn");

const texts = [
    "small windows open slowly while morning air moves across the room quiet streets stay almost empty people carry bags books boxes and small things from one place to another",

    "blue lights across the screen simple buttons small numbers changing quickly keyboard sounds mixed with music random thoughts moving around without any clear order",

    "paper notes coffee cups open tabs old folders new files quick messages short words numbers sitting together while the clock keeps moving from one minute to another",

    "green trees stand beside narrow roads while cars move slowly people wait near shops bags rest on tables and small sounds come from different places",

    "keyboard keys move under quick fingers screens glow softly and words appear one after another while the timer counts down and everything keeps moving forward",

    "bright signs small windows empty chairs long roads quiet rooms open doors moving shadows random letters simple words numbers and spaces filling the screen"
];

let selectedTime = 15;
let timeLeft = selectedTime;
let timer = null;
let started = false;
let finished = false;

let currentText = "";
let currentIndex = 0;
let correctChars = 0;
let totalTyped = 0;

function getRandomText() {
    return texts[Math.floor(Math.random() * texts.length)];
}

function loadText() {
    currentText = getRandomText();
    currentIndex = 0;
    correctChars = 0;
    totalTyped = 0;

    textDisplay.innerHTML = "";

    currentText.split("").forEach((char, index) => {
        const span = document.createElement("span");
        span.textContent = char;

        if (index === 0) {
            span.classList.add("current");
        }

        textDisplay.appendChild(span);
    });
}

function resetTest() {
    clearInterval(timer);

    timeLeft = selectedTime;
    started = false;
    finished = false;

    timeDisplay.textContent = timeLeft;
    wpmDisplay.textContent = "0";
    accuracyDisplay.textContent = "100%";

    result.style.display = "none";
    textDisplay.style.display = "block";

    loadText();
}

function startTimer() {
    if (started) return;

    started = true;

    timer = setInterval(() => {
        timeLeft--;

        timeDisplay.textContent = timeLeft;

        updateStats();

        if (timeLeft <= 0) {
            endTest();
        }
    }, 1000);
}

function updateText() {
    const letters = textDisplay.querySelectorAll("span");

    letters.forEach((letter, index) => {
        letter.classList.remove("current");

        if (index < currentIndex) {
            letter.classList.add("typed");
        }

        if (index === currentIndex) {
            letter.classList.add("current");
        }
    });
}

function updateStats() {
    const elapsedTime = selectedTime - timeLeft;

    if (elapsedTime <= 0) {
        return;
    }

    const minutes = elapsedTime / 60;

    const wpm = Math.round((correctChars / 5) / minutes);

    const accuracy = totalTyped === 0
        ? 100
        : Math.round((correctChars / totalTyped) * 100);

    wpmDisplay.textContent = wpm;
    accuracyDisplay.textContent = accuracy + "%";
}

function handleTyping(event) {
    if (finished) return;

    if (event.key.length !== 1 && event.key !== "Backspace") {
        return;
    }

    event.preventDefault();

    if (!started) {
        startTimer();
    }

    if (event.key === "Backspace") {
        if (currentIndex > 0) {
            currentIndex--;
            totalTyped--;

            const letter = textDisplay.children[currentIndex];

            if (letter.classList.contains("correct")) {
                correctChars--;
            }

            letter.classList.remove("typed");
            letter.classList.remove("correct");
            letter.classList.remove("wrong");

            updateText();
        }

        updateStats();
        return;
    }

    if (currentIndex >= currentText.length) {
        return;
    }

    const currentLetter = textDisplay.children[currentIndex];

    totalTyped++;

    if (event.key === currentText[currentIndex]) {
        currentLetter.classList.add("correct");
        correctChars++;
    } else {
        currentLetter.classList.add("wrong");
    }

    currentIndex++;

    updateText();
    updateStats();

    if (currentIndex >= currentText.length) {
        loadText();
    }
}

function endTest() {
    clearInterval(timer);

    finished = true;
    started = false;

    updateStats();

    const wpm = Number(wpmDisplay.textContent);
    const accuracy = accuracyDisplay.textContent;

    finalWpm.textContent = wpm;
    finalAccuracy.textContent = accuracy;

    let bestWpm = Number(localStorage.getItem("bestWpm")) || 0;

    if (wpm > bestWpm) {
        bestWpm = wpm;
        localStorage.setItem("bestWpm", bestWpm);
    }

    bestWpmDisplay.textContent = bestWpm;

    textDisplay.style.display = "none";
    result.style.display = "block";
}

timeButtons.forEach(button => {
    button.addEventListener("click", () => {
        timeButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedTime = Number(button.dataset.time);

        resetTest();
    });
});

restartBtn.addEventListener("click", resetTest);

tryAgainBtn.addEventListener("click", resetTest);

document.addEventListener("keydown", handleTyping);

resetTest();

const savedBestWpm = Number(localStorage.getItem("bestWpm")) || 0;
bestWpmDisplay.textContent = savedBestWpm;