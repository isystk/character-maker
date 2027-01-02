/** character-maker のコマンド。list / render / open */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { list, renderAll } from "./render";

const USAGE = `使い方:
  character-maker list                                             指定できる値を表示する
  character-maker render <設定.json> <出力フォルダ> [--height 2048]  画像を書き出す
  character-maker open [--port 8765]                               ブラウザの画面を開く
  character-maker --version`;

const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

/** 編集画面（dist/site）を配信し、止まらない */
const open = (port: number) => {
  const siteDir = join(__dirname, "../site");
  if (!existsSync(join(siteDir, "index.html"))) throw new Error("画面がありません。先に npm run build を実行してください");
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url ?? "/", "http://127.0.0.1");
    const file = normalize(join(siteDir, decodeURIComponent(pathname === "/" ? "/index.html" : pathname)));
    if (!file.startsWith(siteDir + sep) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  });
  server.on("error", (e: NodeJS.ErrnoException) => {
    console.error(e.code === "EADDRINUSE" ? `ポート ${port} は使われています。--port で変更してください` : e.message);
    process.exit(1);
  });
  server.listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}/ を開いてください（停止は Ctrl+C）`));
};

const main = () => {
  const [command, ...args] = process.argv.slice(2);
  if (command === "--version") {
    const pkg = JSON.parse(readFileSync(join(__dirname, "../../package.json"), "utf8"));
    console.log(pkg.version);
    return;
  }
  if (command === "--help" || command === undefined) throw new Error(USAGE);
  if (command === "list" && args.length === 0) return list();
  if (command === "render") {
    let height = 2048;
    const at = args.indexOf("--height");
    if (at >= 0) height = Number(args.splice(at, 2)[1]);
    const [file, out] = args;
    if (!file || !out || args.length !== 2 || !Number.isInteger(height) || height < 1) throw new Error(USAGE);
    renderAll(file, out, height);
    return;
  }
  if (command === "open") {
    let port = Number(process.env.PORT ?? 8765);
    const at = args.indexOf("--port");
    if (at >= 0) port = Number(args.splice(at, 2)[1]);
    if (args.length !== 0 || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error(USAGE);
    open(port);
    return;
  }
  throw new Error(USAGE);
};

try {
  main();
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
}
