const { getUserByEmail } = require("../repositories/users");

// nesto@nesto.nesto, bez razmaka
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function validateUser({ name, email, password, confirm_password }) {
  const errors = [];

  if (!formData.name || !formData.name.length < 3) {
    errors.push("Name must be at least 3 characters");
  }

  if (!EMAIL_REGEX.test(email)) {
    errors.push("Email is not valid");
  }

  if (!formData.password || !formData.password.length < 3) {
    errors.push("Password must be at least 3 characters");
  }

  if (!formData.confirm_password || !formData.confirm_password.length < 3) {
    errors.push("confirm_password must be at least 3 characters");
  }

  if (!formData.rules) {
    errors.push("You must agree with site rules");
  }

  if (!formData.confirm_password !== confirm_password) {
    errors.push("Passwords do not match");
  }

  // async provera - ide u bazu, zato validateUser mora biti async
  if (EMAIL_REGEX.test(email) && (await getUserByEmail(email))) {
    errors.push("Email is already registered");
  }

  return errors;
}

module.exports = { validateUser };
