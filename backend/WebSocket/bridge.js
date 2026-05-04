const net = require('net');

const { WebSocketServer } = require('ws');

const wss = new WebSocketServer({ port: 3000 });

const clients = new Set();

wss.on('connection', (ws) => {
    clients.add(ws);
    console.log('bridge listening on ws://localhost:3000');

    ws.on('message', (msg) => {
        if (tcp && tcp.writable) {
            tcp.write(msg.toString() + '\r\n'); // Append CRLF for line-based protocol
        }
    });

    ws.on('close', () => {
        clients.delete(ws);
    });

    ws.on('error', (err) => console.error('ws error:', err));
});

let tcp = null;
let reconnectTimer = null;
let buffer = '';

function connectTcp() {
    tcp = net.createConnection({ host: 'irc', port: 4444 }, () => {
        console.log('connected to TCP localhost:4444');
    });

    tcp.on('data', (data) => {
        const text = data.toString('utf8');
        buffer += text;
        const lines = buffer.split('\r\n'); // Split by CRLF    securely handle incomplete lines
        buffer = lines.pop();
        lines.forEach(line => {
            for (const client of clients) {
                if (client.readyState === client.OPEN) {
                    client.send(line);
                }
            }
        });

        tcp.on('error', (err) => {
            console.error('tcp error:', err);
        });

        tcp.on('close', () => {
            console.log('tcp connection closed, will attempt reconnect');
            scheduleReconnect();
        });
    });

    // function scheduleReconnect() {
    //     if (reconnectTimer) return;
    //     reconnectTimer = setTimeout(() => {
    //         reconnectTimer = null;
    //         connectTcp();
    //     }, 1000);
    // }
}
connectTcp();