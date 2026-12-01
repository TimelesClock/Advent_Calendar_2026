let adventContent = {};
let preloadedAssets = [];
let order = [7, 10, 14, 5, 23, 8, 4, 1, 19, 21, 6, 2, 22, 25, 16, 9, 17, 20, 24, 13, 15, 11, 12, 18, 3];

let today = new Date();

// Lock calendar days progressively until December 25th
let currentDay = 0;

if (today.getFullYear() === 2026) {
    if (today.getMonth() === 11) {
        currentDay = today.getDate();
    } else if (today > new Date(2026, 11, 25)) {
        currentDay = 25;
    }
} else {
    currentDay = 25;
}

let modalContainer = document.getElementById('modal-container');
modalContainer.addEventListener('click', (event) => {
    if (event.target === modalContainer) {
        closeModal();
    }
});

function init() {
    let calendar = document.getElementById('calendar');

    calendar.addEventListener('click', (event) => {
        let square = event.target.closest('.calendar_square');
        if (!square || Number(square.dataset.day) > currentDay) return;
        let day = square.dataset.day;
        createModal(day);
    });

    order.forEach((date_number) => {
        let calendar_square = document.createElement('div');
        calendar_square.classList.add('calendar_square');
        calendar_square.dataset.day = date_number;
        calendar_square.innerText = date_number;

        if (date_number > currentDay) {
            calendar_square.classList.add('locked');
        } else {
            calendar_square.classList.add('unlocked');
        }

        calendar.appendChild(calendar_square);
    });
}

async function loadContent() {
    const response = await fetch('./content.json');
    if (!response.ok) {
        throw new Error('Failed to load content.json');
    }

    adventContent = await response.json();
}

function preloadAllAssets() {
    Object.values(adventContent).forEach(content => {
        content.media.forEach(item => {
            let asset;

            if (item.type === 'image') {
                asset = new Image();
                asset.src = item.src;
            }

            if (item.type === 'video' || item.type === 'audio') {
                asset = document.createElement(item.type);
                asset.preload = 'auto';
                asset.src = item.src;
                asset.load();
            }

            if (asset) {
                preloadedAssets.push(asset);
            }
        });
    });
}

async function createModal(day) {
    let content = adventContent[day];
    if (!content) return;

    let container = document.getElementById('modal-container');

    let modal = document.createElement('div');
    modal.classList.add('modal');

    let modalContent = document.createElement('div');
    modalContent.classList.add('modal-content');

    let title = document.createElement('h2');
    title.innerText = "Day " + day + ": " + content.username;
    title.classList.add('modal-title');

    modalContent.appendChild(title);

    for (const item of content.media) {
        let media;

        if (item.type === 'text') {
            media = document.createElement('div');
            media.classList.add('modal-text');

            let response = await fetch(item.src);

            if (!response.ok) {
                throw new Error('Failed to load text file');
            }

            media.innerText = await response.text();
        }

        if (item.type === 'image') {
            media = document.createElement('img');
            media.src = item.src;
        }

        if (item.type === 'video') {
            media = document.createElement('video');
            media.controls = true;
            media.volume = 0.2;
            media.src = item.src;
        }

        if (item.type === 'audio') {
            media = document.createElement('audio');
            media.controls = true;
            media.volume = 0.2;
            media.src = item.src;
        }

        if (media) {
            modalContent.appendChild(media);
        }
    }

    await Promise.all(
        Array.from(modalContent.querySelectorAll('img, video')).map(media => {
            if (media.tagName === 'IMG') {
                return new Promise(resolve => {
                    if (media.complete) return resolve();

                    media.onload = resolve;
                    media.onerror = resolve;
                });
            }

            return new Promise(resolve => {
                if (media.readyState >= 1) return resolve();

                media.addEventListener('loadedmetadata', resolve, { once: true });
                media.addEventListener('error', resolve, { once: true });
                media.load();
            });
        })
    );

    modal.appendChild(modalContent);

    let closeButton = document.createElement('button');
    closeButton.innerText = 'x';
    closeButton.addEventListener('click', closeModal);

    modal.appendChild(closeButton);

    container.innerHTML = '';
    container.appendChild(modal);
    container.style.display = 'flex';
}

function closeModal() {
    let container = document.getElementById('modal-container');

    container.style.display = 'none';
    container.innerHTML = '';
}


async function start() {
    await loadContent();
    preloadAllAssets();
    init();
}

start();