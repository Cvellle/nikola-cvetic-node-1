const querystring = require("querystring");
const bcrypt = require("bcrypt");

const { getUserByEmailService } = require("../services/userService");

function loginUserAPI(req, res) {
  // body stize u delovima (chunks), skupljamo ga pa parsiramo na "end"
  let body = "";

  req.on("data", (chunk) => {
    body += chunk.toString();
  });

  req.on("end", async () => {
    try {
      const formData = querystring.parse(body);
      const errors = [];

      if (
        typeof formData.password !== "string" ||
        formData.password.length < 4
      ) {
        errors.push("Password must be at least 4 characters");
      }

      if (typeof formData.email !== "string" || !formData.email.includes("@")) {
        errors.push("Invalid email");
      }

      if (errors.length > 0) {
        res.writeHead(400, {
          "Content-Type": "application/json",
        });

        return res.end(JSON.stringify({ errors }));
      }

      const user = await getUserByEmailService(formData.email);

      if (!user) {
        res.writeHead(400, {
          "Content-Type": "application/json",
        });

        return res.end(
          JSON.stringify({
            message: "This user does not exist",
          }),
        );
      }

      const passwordMatch = await bcrypt.compare(
        formData.password,
        user.password,
      );

      if (!passwordMatch) {
        res.writeHead(400, {
          "Content-Type": "application/json",
        });

        return res.end(
          JSON.stringify({
            message: "Wrong password",
          }),
        );
      }

      const data = JSON.stringify({ success: true });
      console.log("Login sucess");

      res.writeHead(200, {
        "Content-Type": "application/json",
      });

      return res.end(data);
    } catch (err) {
      console.log(err);

      res.writeHead(500, {
        "Content-Type": "application/json",
      });

      return res.end(
        JSON.stringify({
          success: false,
          message: "Could not login",
        }),
      );
    }
  });
}

module.exports = loginUserAPI;
