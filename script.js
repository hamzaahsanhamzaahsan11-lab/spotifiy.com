/**
 * Spotify Clone Web Player Script
 * Live Server, VS Code aur GitHub par bina kisi error ke perfectly chalne wala code.
 */
document.addEventListener("DOMContentLoaded", () => {
    console.log("Spotify Player Started Seamlessly...");

    // ==========================================
    // 1. Element Selectors (Elements ka Intikhab)
    // ==========================================
    const songCards = document.querySelectorAll(".song-card");
    const playPauseBtn = document.getElementById("playPause");
    const prevBtn = document.getElementById("previous");
    const nextBtn = document.getElementById("next");
    const songNameDisplay = document.getElementById("songName");
    const artistNameDisplay = document.getElementById("artistName");
    const songTimeDisplay = document.getElementById("songTime");
    const playbar = document.querySelector(".playbar");

    // ==========================================
    // 2. Audio Engine & State (Audio aur Player ki State)
    // ==========================================
    let currentAudio = new Audio();
    let currentSongIndex = -1;
    let isPlaying = false;

    // Time ko minutes aur seconds (MM:SS) mein convert karne ka function
    function formatTime(seconds) {
        if (isNaN(seconds) || !isFinite(seconds)) return "00:00";
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    }

    // ==========================================
    // 3. Central Playback Functions (Gana Chalane ke Functions)
    // ==========================================
    function playSong(index) {
        if (index < 0 || index >= songCards.length) return;

        const card = songCards[index];
        const songSrc = card.getAttribute("data-song");
        const title = card.querySelector(".song-info h4").innerText;
        const artist = card.querySelector(".song-info p").innerText;

        // Agar bilkul naya gana select kiya jaye toh source change karein
        if (currentSongIndex !== index) {
            currentSongIndex = index;
            currentAudio.src = songSrc;

            // Bottom playbar mein song aur artist ka naam update karein
            songNameDisplay.innerText = title;
            artistNameDisplay.innerText = artist;
        }

        currentAudio.play()
            .then(() => {
                isPlaying = true;
                updateInterfaceUI();
            })
            .catch(err => console.warn("Song play karne mein mshla: Audio file ka path ya Live Server port check karein:", err));
    }

    function pauseSong() {
        currentAudio.pause();
        isPlaying = false;
        updateInterfaceUI();
    }

    // Buttons aur animations ko update karne ka function
    function updateInterfaceUI() {
        // Main bottom playbar button ka icon change karein
        playPauseBtn.innerText = isPlaying ? "⏸" : "▶";

        // Playbar par active state lagane ya hatane ke liye
        if (isPlaying) {
            playbar.classList.add("playing");
        } else {
            playbar.classList.remove("playing");
        }

        // Sabhi song cards ke individual play icons ko sync karein
        songCards.forEach((card, index) => {
            const cardBtn = card.querySelector(".play-icon");
            if (!cardBtn) return;

            if (index === currentSongIndex && isPlaying) {
                cardBtn.classList.add("playing");
                cardBtn.innerText = "❚❚"; // Pause icon
            } else {
                cardBtn.classList.remove("playing");
                cardBtn.innerText = "▶"; // Play icon
            }
        });
    }

    // ==========================================
    // 4. Event Listeners (Click Events)
    // ==========================================
    
    // Gano ke cards par click karne ka event
    songCards.forEach((card, index) => {
        card.addEventListener("click", () => {
            if (currentSongIndex === index && isPlaying) {
                pauseSong();
            } else {
                playSong(index);
            }
        });
    });

    // Main play/pause button par click event
    playPauseBtn.addEventListener("click", () => {
        if (currentSongIndex === -1 && songCards.length > 0) {
            playSong(0); // Agar koi gana select nahi hai, toh pehle gaane se start karein
        } else if (isPlaying) {
            pauseSong();
        } else {
            playSong(currentSongIndex);
        }
    });

    // Pichla gana (Previous Button)
    prevBtn.addEventListener("click", () => {
        if (songCards.length === 0) return;
        let newIndex = currentSongIndex - 1;
        if (newIndex < 0) newIndex = songCards.length - 1; // List ke aakhir mein loop karein
        playSong(newIndex);
    });

    // Agla gana (Next Button)
    nextBtn.addEventListener("click", () => {
        if (songCards.length === 0) return;
        let newIndex = currentSongIndex + 1;
        if (newIndex >= songCards.length) newIndex = 0; // List ke shuru mein wapis aa jaye
        playSong(newIndex);
    });

    // Gane ka time bar/duration update karne ka event
    currentAudio.addEventListener("timeupdate", () => {
        const currentText = formatTime(currentAudio.currentTime);
        const durationText = formatTime(currentAudio.duration);
        songTimeDisplay.innerText = `${currentText} / ${durationText}`;
    });

    // Gana khatam hone par khud-ba-khud agla gana chalayein (Auto-advance)
    currentAudio.addEventListener("ended", () => {
        let nextIndex = currentSongIndex + 1;
        if (nextIndex >= songCards.length) {
            nextIndex = 0; 
        }
        playSong(nextIndex);
    });
});