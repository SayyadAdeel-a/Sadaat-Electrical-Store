import fs from "node:fs";
const env = fs.readFileSync(".env", "utf8");
for (const line of env.split(/\r?\n/)) {
  const i = line.indexOf("=");
  if (i > 0) process.env[line.slice(0, i).trim()] = line.slice(i + 1).trim();
}
const jwt = (await import("jsonwebtoken")).default;
const token = jwt.sign({ id: 1, email: "admin@sadaatelectricalstore.com", role: "admin" }, process.env.JWT_SECRET, { expiresIn: "15m" });
process.stdout.write(token);
