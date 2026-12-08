const ADMIN_USERS_KEY = "shopper_admin_users";
const ADMIN_TOKEN_KEY = "shopper_admin_token";

export const ADMIN_DEMO_CREDENTIALS = {
  email: "admin@gmail.com",
  password: "admin123",
};

const encodeBase64Url = (value) =>
  btoa(unescape(encodeURIComponent(JSON.stringify(value))))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

const decodeBase64Url = (value) => {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return JSON.parse(decodeURIComponent(escape(atob(padded))));
};

const createJwt = (user) => {
  const header = { alg: "none", typ: "JWT" };
  const payload = {
    sub: user.email,
    email: user.email,
    name: user.name,
    role: "admin",
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
  };
  return `${encodeBase64Url(header)}.${encodeBase64Url(payload)}.`;
};

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(ADMIN_USERS_KEY) || "[]");
  } catch {
    return [];
  }
};

const saveUsers = (users) => localStorage.setItem(ADMIN_USERS_KEY, JSON.stringify(users));

const ensureDemoUser = () => {
  const users = readUsers();
  if (!users.some((user) => user.email === ADMIN_DEMO_CREDENTIALS.email)) {
    saveUsers([...users, { ...ADMIN_DEMO_CREDENTIALS, name: "Admin User" }]);
  }
};

export const registerAdminUser = (email, password, name) => {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || password.length < 6) {
    return { success: false, message: "Use a valid email and a password of at least 6 characters." };
  }

  const users = readUsers();
  if (users.some((user) => user.email === normalizedEmail)) {
    return { success: false, message: "An admin account with this email already exists." };
  }

  saveUsers([...users, { email: normalizedEmail, password, name: name.trim() || "Admin User" }]);
  return { success: true };
};

export const loginAdminUser = (email, password) => {
  ensureDemoUser();
  const user = readUsers().find(
    (candidate) => candidate.email === email.trim().toLowerCase() && candidate.password === password
  );

  if (!user) {
    return { success: false, message: "Invalid admin email or password." };
  }

  return { success: true, token: createJwt(user) };
};

export const setAdminSession = (token) => localStorage.setItem(ADMIN_TOKEN_KEY, token);

export const clearAdminSession = () => localStorage.removeItem(ADMIN_TOKEN_KEY);

export const getAdminSession = () => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return null;

  try {
    const payload = decodeBase64Url(token.split(".")[1]);
    if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000) || payload.role !== "admin") {
      clearAdminSession();
      return null;
    }
    return { token, user: payload };
  } catch {
    clearAdminSession();
    return null;
  }
};

export const isAdminAuthenticated = () => Boolean(getAdminSession());

export const getCurrentAdminUser = () => getAdminSession()?.user || null;
