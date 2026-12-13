const WebSocket = require('ws');

// Token ve durum Railway Variables sekmesinden okunur
const TOKEN = process.env.DISCORD_TOKEN;
const STATUS = process.env.DISCORD_STATUS || 'dnd';

if (!TOKEN) {
    console.error('Hata: DISCORD_TOKEN ortam değişkeni tanımlanmamış!');
    process.exit(1);
}

const ws = new WebSocket('wss://gateway.discord.gg/?v=10&encoding=json');
let heartbeatInterval = null;

ws.on('open', () => {
    console.log('Discord Gateway bağlantısı açıldı.');
});

ws.on('message', (data) => {
    const payload = JSON.parse(data);
    const { op, d, t } = payload;

    if (op === 10) {
        const { heartbeat_interval } = d;

        heartbeatInterval = setInterval(() => {
            ws.send(JSON.stringify({ op: 1, d: null }));
        }, heartbeat_interval);

        const identifyPayload = {
            op: 2,
            d: {
                token: TOKEN,
                properties: {
                    $os: 'vr',
                    $browser: 'Discord VR',
                    $device: 'vr'
                },
                presence: {
                    status: STATUS,
                    afk: false
                }
            }
        };

        ws.send(JSON.stringify(identifyPayload));
    }

    if (t === 'READY') {
        console.log(`${d.user.username} olarak VR + ${STATUS.toUpperCase()} durumunda giriş yapıldı!`);
    }
});

ws.on('close', (code, reason) => {
    console.log(`Bağlantı kapandı: ${code} - ${reason}`);
    clearInterval(heartbeatInterval);
});

ws.on('error', (err) => {
    console.error('Hata:', err);
});
