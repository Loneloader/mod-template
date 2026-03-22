const fs = require("fs");
const path = require("path");
const archiver = require("archiver");

const ROOT = process.cwd();
const MODS_DIR = path.join(ROOT, "mods");
const DIST_DIR = path.join(ROOT, "dist");
const IGNORE_FILE = path.join(ROOT, "ignorelist.txt");

// logger
const log = (step, msg) => console.log(`[${step}]: ${msg}`);

// ignore list
const readIgnoreList = () =>
    fs.existsSync(IGNORE_FILE)
        ? fs.readFileSync(IGNORE_FILE, "utf-8")
              .split("\n")
              .map(l => l.trim())
              .filter(Boolean)
        : [];

// glob
const buildIgnorePatterns = list =>
    list.flatMap(name => [`**/${name}`, `**/${name}/**`]);

// dist
const ensureDist = () => {
    if (!fs.existsSync(DIST_DIR)) {
        fs.mkdirSync(DIST_DIR, { recursive: true });
        log("INIT", "Created ./dist folder");
    }
};

// ./mods
const getMods = ignoreList =>
    fs.existsSync(MODS_DIR)
        ? fs.readdirSync(MODS_DIR).filter(name => {
              const full = path.join(MODS_DIR, name);
              return fs.statSync(full).isDirectory() && !ignoreList.includes(name);
          })
        : [];

// zip
const zipFolder = (folder, ignorePatterns) =>
    new Promise((resolve, reject) => {
        const src = path.join(MODS_DIR, folder);
        const dest = path.join(DIST_DIR, `${folder}.zip`);

        const output = fs.createWriteStream(dest);
        const archive = archiver("zip", { zlib: { level: 9 } });

        output.on("close", () => {
            log("DONE", `${folder}.zip (${archive.pointer()} bytes)`);
            resolve();
        });

        archive.on("error", reject);

        archive.pipe(output);

        archive.glob("**/*", {
            cwd: src,
            dot: true,
            ignore: ignorePatterns
        });

        archive.finalize();
    });

// main
const main = async () => {
    log("INIT", "Starting build");

    ensureDist();

    const ignoreList = readIgnoreList();
    const ignorePatterns = buildIgnorePatterns(ignoreList);
    const mods = getMods(ignoreList);

    for (const mod of mods) {
        try {
            log("STEP", `Zipping ${mod}`);
            await zipFolder(mod, ignorePatterns);
        } catch (err) {
            log("ERROR", `${mod} -> ${err.message}`);
        }
    }

    log("END", "Build finished");
};

main();