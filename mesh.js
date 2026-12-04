
const fs = require("fs");
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");

const PORT = 11437;
const CONTEXT = 4096;

const MODEL = process.argv[2];

const ROOT = __dirname;

const SERVER = process.platform === "win32"
    ? path.join(
        ROOT,
        "llama.cpp/build/bin/Release/llama-server.exe"
    )
    : path.join(
        ROOT,
        "llama.cpp/build/bin/llama-server"
    );

function checkNode(node) {
    return new Promise(function(resolve) {
        const socket = new net.Socket();

        let finished = false;

        function finish(online) {
            if (finished) return;

            finished = true;
            socket.destroy();

            resolve({
                ...node,
                online: online
            });
        }

        socket.setTimeout(3000);

        socket.once("connect", function() {
            finish(true);
        });

        socket.once("error", function() {
            finish(false);
        });

        socket.once("timeout", function() {
            finish(false);
        });

        socket.connect(node.port, node.host);
    });
}

async function main() {
    console.log("================================");
    console.log("         BITLLAMA MESH");
    console.log("================================");

    if (!MODEL || !fs.existsSync(MODEL)) {
        console.error("Usage: node mesh.js model.gguf");
        process.exit(1);
    }

    if (!fs.existsSync(SERVER)) {
        console.error("llama-server not found:", SERVER);
        process.exit(1);
    }

    const nodes = JSON.parse(
        fs.readFileSync(
            path.join(ROOT, "nodes.json"),
            "utf8"
        )
    ).filter(function(node) {
        return node.enabled;
    });

    console.log("\nDiscovering nodes...\n");

    const results = await Promise.all(
        nodes.map(checkNode)
    );

    const online = results.filter(function(node) {
        return node.online;
    });

    console.table(results.map(function(node) {
        return {
            ID: node.id,
            GPU: node.gpu,
            VRAM: node.vram + " MB",
            Status: node.online ? "ONLINE" : "OFFLINE"
        };
    }));

    if (online.length === 0) {
        console.error("No available mesh nodes.");
        process.exit(1);
    }

    const totalVRAM = online.reduce(function(total, node) {
        return total + node.vram;
    }, 0);

    const rpc = online.map(function(node) {
        return node.host + ":" + node.port;
    }).join(",");

    console.log("Online nodes: " + online.length);
    console.log("Declared remote VRAM: " + totalVRAM + " MB");
    console.log("RPC endpoints: " + rpc);
    console.log("Model: " + MODEL);

    const args = [
        "-m", path.resolve(MODEL),
        "--rpc", rpc,
        "--split-mode", "layer",
        "-ngl", "all",
        "-c", String(CONTEXT),
        "--host", "127.0.0.1",
        "--port", String(PORT)
    ];

    console.log("\nStarting distributed inference...");
    console.log("API: http://127.0.0.1:" + PORT);

    const server = spawn(SERVER, args, {
        stdio: "inherit",
        shell: false
    });

    server.on("error", function(error) {
        console.error(error.message);
        process.exitCode = 1;
    });

    server.on("exit", function(code) {
        console.log("Mesh stopped:", code);
        process.exitCode = code === 0 ? 0 : 1;
    });

    process.on("SIGINT", function() {
        server.kill("SIGINT");
    });

    process.on("SIGTERM", function() {
        server.kill("SIGTERM");
    });
}

main().catch(function(error) {
    console.error(error);
    process.exitCode = 1;
});
