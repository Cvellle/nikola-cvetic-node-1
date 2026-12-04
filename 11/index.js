const http = require("http");
const path = require("path");

// Register event listeners before handling requests.
require("./src/events/listeners");

const handleStaticFiles = require("./src/handlers/staticHandler");
const handleApiCall = require("./src/handlers/apiHandler");
const handlePage = require("./src/handlers/pageHandler");
const { getAllProducts, getProductBySlug } = require("./src/products");

const server = http.createServer(async (req, res) => {
  // Extract pathname without query parameters.
  const pathname = new URL(req.url, `http://${req.headers.host || "localhost"}`)
    .pathname;

  // /product/product-1 -> slug = "product-1"
  const productMatch = pathname.match(/^\/product\/([\w-]+)$/);

  try {
    if (pathname.startsWith("/public/")) {
      handleStaticFiles(req, res);
    } else if (pathname.startsWith("/api/")) {
      handleApiCall(req, res);
    } else if (pathname === "/") {
      handlePage(
        "home",
        {
          title: "Home",
          name: "Nikola",
          age: 30,
          height: 185,
          weight: 85,
          products: await getAllProducts(),
        },
        req,
        res,
      );
    } else if (pathname === "/news") {
      handlePage(
        "news",
        {
          title: "News",
          news: require(path.join(__dirname, "data", "news.json")),
        },
        req,
        res,
      );
    } else if (pathname === "/products") {
      handlePage(
        "products",
        { title: "Products", products: await getAllProducts() },
        req,
        res,
      );
    } else if (pathname === "/about") {
      handlePage(
        "about",
        {
          title: "About",
          course: "Node.js kurs",
          topics: ["http module", "event emitters", "ejs templates", "mysql"],
        },
        req,
        res,
      );
    } else if (pathname === "/register") {
      handlePage(
        "register",
        { title: "Register", errors: [], name: "", email: "" },
        req,
        res,
      );
    } else if (productMatch) {
      const product = await getProductBySlug(productMatch[1]);

      // url moze da izgleda dobro, a da proizvod ne postoji u bazi -> null -> 404
      if (product) {
        handlePage(
          "permalink",
          { title: product.name, product: product },
          req,
          res,
        );
      } else {
        res.statusCode = 404;
        handlePage("404", { title: "Not found", url: pathname }, req, res);
      }
    } else {
      res.statusCode = 404;
      handlePage("404", { title: "Not found", url: pathname }, req, res);
    }
  } catch (err) {
    console.log(err);
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Could not load page");
  }
});

server.listen(3000);

console.log("Server is running at http://localhost:3000/");
