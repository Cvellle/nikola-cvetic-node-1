const registerUserAPI = require("../api/registerUserAPI");
const loginUserAPI = require("../api/loginUserAPI");

function handleApiCall(req, res) {
  // pathname - izdvajamo putanju bez query parametara
  const pathname = new URL(req.url, `http://${req.headers.host || "localhost"}`)
    .pathname;

  const urlMatch = pathname.match(/^\/api\/([\w-]+)$/);

  if (urlMatch && urlMatch[1] === "register" && req.method === "POST") {
    return registerUserAPI(req, res);
  }

  if (urlMatch && urlMatch[1] === "login" && req.method === "POST") {
    return loginUserAPI(req, res);
  }

  // 404 - nepoznata API ruta ili nepodrzana HTTP metoda
  res.writeHead(404, {
    "Content-Type": "application/json",
  });

  return res.end(
    JSON.stringify({
      success: false,
      message: "API endpoint not found",
    }),
  );
}

module.exports = handleApiCall;
