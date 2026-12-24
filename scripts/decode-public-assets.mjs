// GitHub 커넥터는 UTF-8 텍스트만 push할 수 있고 한 번에 올릴 수 있는
// 크기도 제한돼 있어, 영상 같은 바이너리는 public/ 아래에
// <파일명>.b64.part01, .part02 ... (base64 텍스트 조각)로 올려 두고
// 빌드 시작 때 조각을 이어 원래 바이너리로 복원한다.
// 조각 없이 <파일명>.b64 하나만 있어도 복원한다.
// 새 영상도 같은 방식으로 올리면 된다.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function decodePublicAssets(root = process.cwd()) {
  const publicDir = path.join(root, "public");
  if (!fs.existsSync(publicDir)) return [];
  const groups = new Map(); // target -> [{part, file}]
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else {
        const m = entry.name.match(/^(.*\.b64)(?:\.part(\d+))?$/);
        if (m) {
          const target = path.join(dir, m[1].slice(0, -4));
          if (!groups.has(target)) groups.set(target, []);
          groups.get(target).push({ part: m[2] ? Number(m[2]) : 0, file: full });
        }
      }
    }
  };
  walk(publicDir);
  const done = [];
  for (const [target, parts] of groups) {
    parts.sort((a, b) => a.part - b.part);
    const b64 = parts
      .map((p) => fs.readFileSync(p.file, "utf8"))
      .join("")
      .replace(/\s+/g, "");
    const buf = Buffer.from(b64, "base64");
    if (!fs.existsSync(target) || fs.statSync(target).size !== buf.length) {
      fs.writeFileSync(target, buf);
    }
    done.push(path.relative(root, target));
  }
  return done;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const done = decodePublicAssets();
  console.log(`decoded public assets: ${done.join(", ") || "none"}`);
}
