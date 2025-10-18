let CurrentSong = new Audio();
let songs = []; // Define 'songs' array globally or pass it. Using global here for simplicity.
let play = null; // Declare play globally to be accessible outside of DOMContentLoaded

window.addEventListener("DOMContentLoaded", () => {
    // Assign to the global 'play' variable
    play = document.getElementById("play");
    const next = document.getElementById("next");
    seekbar = document.querySelector(".seekbar");
    search=document.querySelector(".search img");
    prev=document.getElementById("previous");
     const leftside = document.querySelector(".leftside");
     close=document.getElementById("close");

     close.addEventListener("click",()=>{
         leftside.classList.remove("show-leftside"); 
        
        // Optional: Show the search icon again after closing the menu
        search.style.display = 'block'; 
     })

    search.addEventListener("click",()=>{
        leftside.classList.toggle("show-leftside");
        search.classList.toggle("rotate");

    })

    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width);
        CurrentSong.currentTime = percent * CurrentSong.duration;
  document.querySelector(".circle").style.left = (e.offsetX/e.target.getBoundingClientRect().width )* 100 + "%";
});

    play.addEventListener("click", () => {
        // If the CurrentSong src hasn't been set yet (first time)
        // AND there are songs available, set the source to the first song.
        if (!CurrentSong.src && songs.length > 0) {
            // Set the source but don't automatically play yet
            playMusic(songs[0], true);
        }

        if (CurrentSong.paused) {
            CurrentSong.play();
            play.src = "/assets/pause.svg";
        } else {
            CurrentSong.pause();
            play.src = "/assets/play.svg";
        }
    });
     prev.addEventListener("click", () => {
        let fullPath = CurrentSong.src.split('/');
        let trackNameEncoded = fullPath[fullPath.length - 1];
        let currentTrackName = decodeURIComponent(trackNameEncoded);

        let currentIndex = songs.findIndex(song => song.trim() === currentTrackName.trim());

        if (currentIndex !== -1) {
            // Calculate the previous index:
            // (currentIndex - 1 + songs.length) ensures the result is always positive.
            // % songs.length handles the wrap-around (if index is 0, it becomes last index).
            let prevIndex = (currentIndex - 1 + songs.length) % songs.length;
            playMusic(songs[prevIndex]);
        }
    });

    next.addEventListener("click", () => {
        // Need to get the actual song title from the full URL.
        // It's safer to rely on an index if you manage it, but let's stick to your logic:
        // 1. Get the last part of the URL.
        // 2. Decode it.
        // 3. Find it in the 'songs' array.
        // NOTE: The 'songs' array is populated in 'main()' and should be globally accessible or passed.

        // This is a complex way to get the current track name; ensure 'songs' is global/accessible.
        let fullPath = CurrentSong.src.split('/');
        let trackNameEncoded = fullPath[fullPath.length - 1];
        let currentTrackName = decodeURIComponent(trackNameEncoded);

        let currentIndex = songs.findIndex(song => song.trim() === currentTrackName.trim());

        if (currentIndex !== -1) {
            let nextIndex = (currentIndex + 1) % songs.length;
            playMusic(songs[nextIndex]);
        }
    });

    // Call main() here to ensure DOM elements are loaded before it tries to manipulate them.
    main();
});


async function getSongs() {
    // ... (Your existing getSongs logic remains the same)
    let a = await fetch("http://127.0.0.1:5500/music/");
    let response = await a.text();

    let element = document.createElement("div");
    element.innerHTML = response;

    let links = element.querySelectorAll('#files li a');

    let titles = Array.from(links)
        .map(link => link.getAttribute('href'))
        .filter(href => href && href.endsWith('.mp3'));

    return titles;
}

const playMusic = (track, pause = false) => {
    // 'play' is now a globally accessible variable (assigned in DOMContentLoaded)
    // You need to ensure 'play' is defined when this is called.
    if (!play) {
        console.error("Play button not yet initialized.");
        return;
    }

    // track should be URI-encoded for safety
    CurrentSong.src = "/music/" + encodeURIComponent(track.trim());
    let displayTrack = track.trim();

    // 2. Remove '.mp3' if the string ends with it
    if (displayTrack.endsWith('.mp3')) {
        displayTrack = displayTrack.slice(0, -4); // .mp3 is 4 characters
    }

    // Update song info immediately when song source changes
    // if(length(displayTrack) > 30){
    //     displayTrack = displayTrack.substring(0, 27) + '...'; // Truncate and add ellipsis
    // }
    document.querySelector(".songinfo").innerHTML = displayTrack; // Use the actual track name
    document.querySelector(".songtime").innerHTML = "0:00/0:00"; // Reset time display

    if (!pause) {
        CurrentSong.play();
        play.src = "/assets/pause.svg";
    } else {
        // If 'pause' is true, don't play, but ensure the button reflects the pause state initially
        CurrentSong.pause(); // Ensure it's paused/stopped
        play.src = "/assets/play.svg"; // Show the 'play' icon
    }
}


async function main() {
    let fetchedSongs = await getSongs();

    // Cleanup and populate the global 'songs' array
    songs = fetchedSongs
        .map(song => decodeURIComponent(song))
        .map(song => song.replace('/music/', ''));

    console.log("Loaded songs:", songs);

    let songListElement = document.querySelector('.songlist ul');
    songListElement.innerHTML = '';
    for (const song of songs) {
        // The list item should only contain the song name.
        songListElement.innerHTML += `<li><span class="info"><span>${song}</span></span></li>`;
    }


    if (songs.length > 0) {
        // 1. **Do NOT play or set the source here.**
        // 2. We will set the source of the first song on the first user click of the play button.
        // 3. For now, we only need to ensure the list is built.
        console.log("First song is ready to be played on button interaction.");
    } else {
        console.log("No songs found.");
        return;
    }

    // Add click events to song list items
    const listItems = document.querySelectorAll(".songlist ul li");
    listItems.forEach(e => {
        e.addEventListener("click", () => {
            const titleElem = e.querySelector(".info span");
            if (titleElem) {
                console.log("Selected song:", titleElem.innerHTML);
                // When a song is clicked in the list, it should play immediately
                playMusic(titleElem.innerHTML);
            }
        });
    });

}

// ... (Your formatSecondsToMinutes and timeupdate listener remain the same)
function formatSecondsToMinutes(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
}

//add time update to seekbar
CurrentSong.addEventListener("timeupdate", () => {
    // Only update if duration is a valid number
    if (isFinite(CurrentSong.duration)) {
        document.querySelector(".songtime").innerHTML = `${formatSecondsToMinutes(CurrentSong.currentTime)}/${formatSecondsToMinutes(CurrentSong.duration)}`;
    }

    document.querySelector(".circle").style.left = (CurrentSong.currentTime / CurrentSong.duration) * 100 + "%";
});
