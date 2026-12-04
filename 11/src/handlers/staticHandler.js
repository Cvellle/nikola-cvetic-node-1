const fs = require("fs");
const path = require("path");

const contentTypes = {
  ".html": { type: "text/html", encoding: "utf-8" },
  ".css": { type: "text/css", encoding: "utf-8" },
  ".js": { type: "application/javascript", encoding: "utf-8" },
  ".json": { type: "application/json", encoding: "utf-8" },
  ".png": { type: "image/png", encoding: "" },
  ".jpg": { type: "image/jpeg", encoding: "" },
  ".jpeg": { type: "image/jpeg", encoding: "" },
  ".gif": { type: "image/gif", encoding: "" },
  ".svg": { type: "image/svg+xml", encoding: "utf-8" },
  ".ico": { type: "image/x-icon", encoding: "" },
};

const publicDir = path.resolve(__dirname, "..", "..", "public");

function handleStaticFiles(req, res) {
  const pathname = new URL(req.url, `http://${req.headers.host || "localhost"}`)
    .pathname;

  // Remove /public prefix and decode URL characters.
  let relativePath;

  try {
    relativePath = decodeURIComponent(pathname.replace(/^\/public\//, ""));
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain" });
    res.end("Invalid URL");
    return;
  }

  // Resolve requested file inside public directory.
  const filePath = path.resolve(publicDir, relativePath);

  // Prevent access to files outside public directory.
  if (!filePath.startsWith(publicDir + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = contentTypes[ext];

  if (!contentType) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("File type not supported");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("File not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type":
        contentType.type +
        (contentType.encoding ? `; charset=${contentType.encoding}` : ""),
    });

    res.end(data);
  });
}

module.exports = handleStaticFiles;
