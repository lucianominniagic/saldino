export function isRegistrationAllowed() {
  return process.env.ALLOW_REGISTRATION !== "false";
}
