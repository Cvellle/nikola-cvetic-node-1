const bcrypt = require("bcrypt");

const {
  findAllUsers,
  insertUser,
  getUserByEmail,
} = require("../repositories/users");

// salt rounds - koliko puta se hesira (2^10), vise = sigurnije ali sporije
const SALT_ROUNDS = 10;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// servis ne zna za req/res - vraca { errors, user }, a handler odlucuje sta salje
async function createUser(formData) {
  const errors = [];

  // ?? "" - ako polje ne postoji, da ne bi puklo na .length / .trim()
  const user = {
    name: String(formData.name ?? "").trim(),
    email: String(formData.email ?? "")
      .trim()
      .toLowerCase(),
    password: String(formData.password ?? ""),
    confirm_password: String(formData.confirm_password ?? ""),
  };

  if (user.name.length < 3) {
    errors.push("Name must be at least 3 characters");
  }

  if (!EMAIL_REGEX.test(user.email)) {
    errors.push("Email is not valid");
  }

  if (user.password.length < 3) {
    errors.push("Password must be at least 3 characters");
  }

  if (user.confirm_password.length < 3) {
    errors.push("Confirm password must be at least 3 characters");
  }

  if (user.password !== user.confirm_password) {
    errors.push("Passwords do not match");
  }

  if (!formData.rules) {
    errors.push("You must agree with site rules");
  }

  // async provera - ide u bazu, zato koristimo await
  if (EMAIL_REGEX.test(user.email)) {
    const existingUser = await getUserByEmailService(user.email);

    if (existingUser) {
      errors.push("Email is already registered");
    }
  }

  // Ne vracamo lozinke handleru
  const safeUser = {
    name: user.name,
    email: user.email,
  };

  if (errors.length) {
    return { errors, user: safeUser };
  }

  try {
    const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);
    const id = await insertUser(user.name, user.email, hashedPassword);

    return {
      errors: [],
      user: { ...safeUser, id },
    };
  } catch (err) {
    // ako dva zahteva sa istim emailom prodju proveru u isto vreme, UNIQUE u bazi ih zaustavlja
    if (err.code === "ER_DUP_ENTRY") {
      return {
        errors: ["Email is already registered"],
        user: safeUser,
      };
    }

    throw err;
  }
}

async function getAllUsers() {
  return findAllUsers();
}

async function getUserByEmailService(email) {
  return getUserByEmail(email);
}

module.exports = {
  createUser,
  getAllUsers,
  getUserByEmailService,
};
