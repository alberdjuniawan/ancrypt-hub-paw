// init
document.addEventListener('DOMContentLoaded', () => {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('active'); });
    }, { threshold: 0.06 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    if (document.getElementById('crypto-container')) {
        fetchCryptoData();
        buildPickerGrid();
        populateInitialChat();
    }
});

// data mockup
const allCoins = {
    meme: [
        { symbol: "PEPE",  name: "Pepe",      price: 0.00000985, lowest: 0.00000810, highest: 0.00001050, change: 15.2  },
        { symbol: "DOGE",  name: "Dogecoin",  price: 0.155,      lowest: 0.140,      highest: 0.160,      change: 8.5   },
        { symbol: "SHIB",  name: "Shiba",     price: 0.00002410, lowest: 0.00002300, highest: 0.00002700, change: -3.1  },
        { symbol: "FART",  name: "Fartcoin",  price: 0.0005,     lowest: 0.0001,     highest: 0.0009,     change: 150.0 },
        { symbol: "BONK",  name: "Bonk",      price: 0.00002810, lowest: 0.00002100, highest: 0.00003100, change: 22.4  },
        { symbol: "WIF",   name: "DogWifHat", price: 2.41,       lowest: 1.90,       highest: 2.70,       change: 6.8   },
        { symbol: "FLOKI", name: "Floki",     price: 0.000182,   lowest: 0.000150,   highest: 0.000210,   change: -1.4  },
        { symbol: "MEME",  name: "Meme",      price: 0.0312,     lowest: 0.0270,     highest: 0.0350,     change: 9.2   },
    ],
    major: [
        { symbol: "BTC",  name: "Bitcoin",   price: 66558.41, lowest: 65000.00, highest: 68100.00, change: -0.5 },
        { symbol: "ETH",  name: "Ethereum",  price: 3450.20,  lowest: 3300.00,  highest: 3600.00,  change: 1.2  },
        { symbol: "SOL",  name: "Solana",    price: 145.80,   lowest: 130.00,   highest: 155.00,   change: 5.4  },
        { symbol: "BNB",  name: "Binance",   price: 580.40,   lowest: 570.00,   highest: 590.00,   change: 0.8  },
        { symbol: "XRP",  name: "Ripple",    price: 0.521,    lowest: 0.490,    highest: 0.550,    change: 2.1  },
        { symbol: "ADA",  name: "Cardano",   price: 0.437,    lowest: 0.410,    highest: 0.460,    change: -1.8 },
        { symbol: "AVAX", name: "Avalanche", price: 35.20,    lowest: 32.00,    highest: 37.50,    change: 4.2  },
        { symbol: "DOT",  name: "Polkadot",  price: 7.85,     lowest: 7.10,     highest: 8.30,     change: 3.5  },
    ],
    defi: [
        { symbol: "UNI",   name: "Uniswap",   price: 7.42,  lowest: 6.90,  highest: 7.80,  change: 3.8  },
        { symbol: "AAVE",  name: "Aave",      price: 92.10, lowest: 85.00, highest: 98.00, change: 5.1  },
        { symbol: "LINK",  name: "Chainlink", price: 14.25, lowest: 13.10, highest: 15.20, change: 2.9  },
        { symbol: "CRV",   name: "Curve",     price: 0.412, lowest: 0.370, highest: 0.450, change: -2.3 },
        { symbol: "MKR",   name: "Maker",     price: 2890,  lowest: 2700,  highest: 3050,  change: 4.7  },
        { symbol: "SNX",   name: "Synthetix", price: 2.81,  lowest: 2.50,  highest: 3.10,  change: 7.2  },
        { symbol: "COMP",  name: "Compound",  price: 52.30, lowest: 48.00, highest: 56.00, change: 1.5  },
        { symbol: "1INCH", name: "1inch",     price: 0.374, lowest: 0.320, highest: 0.410, change: -0.8 },
    ],
};
const allCoinsList = Object.values(allCoins).flat();

let currentCategory = 'meme';
let currentViewMode = 'grid';
let customSelected = new Set(['BTC', 'ETH', 'DOGE', 'PEPE', 'SOL', 'WIF']);
let pendingSelection = new Set();
const MAX_CUSTOM = 12;

// category
function setCategoryFilter(value, el) {
    currentCategory = value;
    document.querySelectorAll('.scroll-filter-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    const editBtn = document.getElementById('custom-edit-btn');
    if (editBtn) editBtn.style.display = value === 'custom' ? 'inline-flex' : 'none';
    fetchCryptoData();
}

// view mode
function setViewMode(mode) {
    currentViewMode = mode;
    document.querySelectorAll('.view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    fetchCryptoData();
}

// render coins
function fetchCryptoData() {
    const container = document.getElementById('crypto-container');
    if (!container) return;

    const isCustom = currentCategory === 'custom';
    const gridClass = { grid: 'crypto-grid', list: 'crypto-list', compact: 'crypto-compact' }[currentViewMode] || 'crypto-grid';
    container.className = gridClass;
    container.innerHTML = '';

    const coins = isCustom
        ? allCoinsList.filter(c => customSelected.has(c.symbol))
        : (allCoins[currentCategory] || []);

    coins.forEach((coin, index) => {
        const isPos = coin.change >= 0;
        const totalRange = coin.highest - coin.lowest;
        const posPercent = Math.min(Math.max(((coin.price - coin.lowest) / totalRange) * 100, 0), 100);
        const priceStr = '$' + coin.price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 8 });
        const changeStr = (isPos ? '+' : '') + coin.change + '%';
        const changeColor = isPos ? '#16a34a' : '#dc2626';

        let card;

        if (currentViewMode === 'list') {
            card = document.createElement('div');
            card.className = 'coin-card-list reveal';
            card.style.transitionDelay = `${index * 0.05}s`;
            card.innerHTML = `
                <div>
                    <div class="coin-symbol">${coin.symbol}</div>
                    <span class="coin-name-badge">${coin.name}</span>
                </div>
                <div>
                    <div class="coin-range">
                        <span>L: $${coin.lowest.toLocaleString('en-US')}</span>
                        <span>H: $${coin.highest.toLocaleString('en-US')}</span>
                    </div>
                    <div class="price-bar">
                        <div class="price-fill" style="width:${posPercent}%;"></div>
                        <div class="price-indicator" style="left:calc(${posPercent}% - 3px);"></div>
                    </div>
                </div>
                <div>
                    <div class="coin-price">${priceStr}</div>
                    <div class="coin-change" style="color:${changeColor};">${changeStr}</div>
                </div>`;

        } else if (currentViewMode === 'compact') {
            card = document.createElement('div');
            card.className = 'coin-card-compact reveal';
            card.style.transitionDelay = `${index * 0.04}s`;
            card.innerHTML = `
                <div class="coin-symbol">${coin.symbol}</div>
                <div style="font-family:'Bebas Neue',sans-serif;letter-spacing:.02em;font-size:0.9rem;margin-top:2px;">${priceStr}</div>
                <div style="font-size:.65rem;font-weight:700;color:${changeColor};margin-top:1px;">${changeStr}</div>
                <div class="price-bar" style="margin-top:6px;">
                    <div class="price-fill" style="width:${posPercent}%;"></div>
                    <div class="price-indicator" style="left:calc(${posPercent}% - 3px);"></div>
                </div>`;

        } else {
            card = document.createElement('div');
            card.className = 'coin-card reveal';
            card.style.transitionDelay = `${index * 0.06}s`;
            card.innerHTML = `
                <div class="coin-top">
                    <div>
                        <div class="coin-symbol">${coin.symbol}</div>
                        <span class="coin-name-badge">${coin.name}</span>
                    </div>
                    <div>
                        <div class="coin-price">${priceStr}</div>
                        <div class="coin-change" style="color:${changeColor};">${changeStr}</div>
                    </div>
                </div>
                <div class="coin-range">
                    <span>L: $${coin.lowest.toLocaleString('en-US')}</span>
                    <span>H: $${coin.highest.toLocaleString('en-US')}</span>
                </div>
                <div class="price-bar">
                    <div class="price-fill" style="width:${posPercent}%;"></div>
                    <div class="price-indicator" style="left:calc(${posPercent}% - 3px);"></div>
                </div>`;
        }

        container.appendChild(card);
        setTimeout(() => card.classList.add('active'), 60 + index * 55);
    });
}

// custom picker modal
let bsModal = null;

function buildPickerGrid() {
    const grid = document.getElementById('coin-picker-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const categories = [
        { label: 'Meme Coins', coins: allCoins.meme },
        { label: 'Top Majors', coins: allCoins.major },
        { label: 'DeFi',       coins: allCoins.defi  },
    ];
    categories.forEach(cat => {
        const header = document.createElement('div');
        header.className = 'picker-cat-label';
        header.textContent = '— ' + cat.label;
        grid.appendChild(header);
        cat.coins.forEach(coin => {
            const sel = pendingSelection.has(coin.symbol);
            const item = document.createElement('div');
            item.className = 'picker-item' + (sel ? ' selected' : '');
            item.setAttribute('data-symbol', coin.symbol);
            item.innerHTML = `
                <div>
                    <div class="picker-sym">${coin.symbol}</div>
                    <div class="picker-name">${coin.name}</div>
                </div>
                <i class="fa-solid fa-check" style="${sel ? '' : 'visibility:hidden;'}font-size:.7rem;"></i>`;
            item.onclick = () => togglePickerItem(coin.symbol, item);
            grid.appendChild(item);
        });
    });
}

function togglePickerItem(symbol, el) {
    if (pendingSelection.has(symbol)) {
        pendingSelection.delete(symbol);
        el.classList.remove('selected');
        el.querySelector('i').style.visibility = 'hidden';
    } else {
        if (pendingSelection.size >= MAX_CUSTOM) {
            const hint = document.getElementById('picker-hint');
            hint.textContent = `Maks. ${MAX_CUSTOM} coin!`;
            hint.style.color = '#dc2626';
            setTimeout(() => { hint.textContent = 'Klik coin untuk toggle'; hint.style.color = ''; }, 2000);
            return;
        }
        pendingSelection.add(symbol);
        el.classList.add('selected');
        el.querySelector('i').style.visibility = 'visible';
    }
    document.getElementById('picker-selected-count').textContent = pendingSelection.size;
}

function openModal() {
    pendingSelection = new Set(customSelected);
    buildPickerGrid();
    document.getElementById('picker-selected-count').textContent = pendingSelection.size;
    if (!bsModal) {
        bsModal = new bootstrap.Modal(document.getElementById('coinModal'));
    }
    bsModal.show();
}
function closeModal() {
    if (bsModal) bsModal.hide();
}
function applyCustom() {
    customSelected = new Set(pendingSelection);
    closeModal();
    fetchCryptoData();
}

// chat
const seedMessages = [
    { sender: 'Anon_4821', text: 'PEPE dumping lagi wkwk',               delay: 0    },
    { sender: 'CryptoRat', text: 'HODL aja ser, bakal moon soon™',            delay: 350  },
    { sender: 'Anon_4821', text: 'BTC juga -0.5% hari ini wkwk',             delay: 700  },
    { sender: 'DeFiSer',   text: 'FART coin naik 150%??? lmaooo',           delay: 1050 },
    { sender: 'Nadine_Bot',text: 'Buy buy buy!. Very bullish',delay: 1400 },
    { sender: 'Anon_7743', text: 'NFA tapi ini bottom signal',           delay: 1750 },
];

const botReplies = [
    "Lessgoo all in fart",
    "WAGMI frens!",
    "Degen mode activated. No financial advice here lol.",
    "Buy the dip?",
    "This is not financial advice. This is financial vibes.",
    "Wen moon? Soon™",
    "NFA, DYOR, but trust the process wkwk",
    "Sir, have you considered not looking at charts?",
    "Fart bulisshhhhhh!!!!!",
    "FART pumping — the sign we've been waiting for.",
];

function populateInitialChat() {
    const chatBox = document.getElementById('chat-box');
    if (!chatBox) return;
    const sysTag = document.createElement('div');
    sysTag.className = 'system-tag';
    sysTag.innerHTML = '<span>Server: Welcome to the Lounge.</span>';
    chatBox.appendChild(sysTag);

    seedMessages.forEach(msg => {
        setTimeout(() => {
            const wrapper = document.createElement('div');
            wrapper.className = 'msg-wrapper other animate-pop';
            wrapper.innerHTML = `
                <span class="sender-name">${msg.sender}</span>
                <div class="bubble bubble-other">${msg.text}</div>`;
            chatBox.appendChild(wrapper);
            chatBox.scrollTop = chatBox.scrollHeight;
        }, msg.delay + 500);
    });
}

function handleKeyPress(e) { if (e.key === 'Enter') sendMessage(); }

function sendMessage() {
    const chatInput = document.getElementById('chat-input');
    const nameInput = document.getElementById('chat-name');
    if (!chatInput) return;
    const text = chatInput.value.trim();
    if (!text) return;
    const senderName = (nameInput && nameInput.value.trim())
        ? nameInput.value.trim()
        : 'Anon_' + Math.floor(1000 + Math.random() * 9000);
    renderMessage(senderName, text, true);
    chatInput.value = '';
    showTypingIndicator();
    setTimeout(() => {
        removeTypingIndicator();
        renderMessage('Nadine_Bot', botReplies[Math.floor(Math.random() * botReplies.length)], false);
    }, 1400);
}

function renderMessage(sender, text, isMe) {
    const chatBox = document.getElementById('chat-box');
    const wrapper = document.createElement('div');
    wrapper.className = `msg-wrapper ${isMe ? 'me' : 'other'} animate-pop`;
    wrapper.innerHTML = `
        <span class="sender-name">${sender}</span>
        <div class="bubble ${isMe ? 'bubble-me' : 'bubble-other'}">${text}</div>`;
    chatBox.appendChild(wrapper);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function showTypingIndicator() {
    const chatBox = document.getElementById('chat-box');
    const div = document.createElement('div');
    div.id = 'typing-indicator';
    div.className = 'msg-wrapper other animate-pop';
    div.innerHTML = `
        <span class="sender-name">Nadine-Bot</span>
        <div class="bubble bubble-other" style="display:flex;gap:4px;padding:.875rem 1rem;">
            <div class="dot-blink"></div><div class="dot-blink"></div><div class="dot-blink"></div>
        </div>`;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTypingIndicator() {
    const el = document.getElementById('typing-indicator');
    if (el) el.remove();
}
