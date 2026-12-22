const fs = require("node:fs");
const profiles = require("./eas.json").build;

module.exports = ({ config }) => {
  const { APP_VARIANT, EAS_BUILD_PROFILE, EAS_BUILD_PROJECT_ID } = process.env;
  if (
    config.version !== require("./package.json").version ||
    config.version !== require("./.release-please-manifest.json")["."] ||
    !/^\d+\.\d+\.\d+$/.test(config.version)
  )
    throw Error("Versões divergentes");
  for (const key of Object.keys(process.env))
    if (key.startsWith("EXPO_PUBLIC_") && key !== "EXPO_PUBLIC_PROJECT_ROOT")
      throw Error("Variável pública sem aprovação: " + key);
  if (
    EAS_BUILD_PROFILE &&
    profiles[EAS_BUILD_PROFILE]?.env?.APP_VARIANT !== APP_VARIANT
  )
    throw Error("Perfil incompatível");
  if (!APP_VARIANT && !EAS_BUILD_PROFILE && !process.env.EAS_BUILD)
    return config;
  const suffix = { dev: ".dev", staging: ".staging", prod: "" }[APP_VARIANT];
  if (typeof suffix !== "string") throw Error("APP_VARIANT inválida");
  const smoke = process.env.LOCAL_SMOKE === "1";
  if (
    smoke &&
    (APP_VARIANT !== "dev" || EAS_BUILD_PROFILE || process.env.EAS_BUILD)
  )
    throw Error("Smoke exclusivo da CI local");
  const identity = smoke
    ? {
        name: "Signal",
        slug: "signal",
        scheme: "signal",
        id: "org.smoke.signal",
      }
    : JSON.parse(fs.readFileSync("./mobile.json", "utf8"));
  const { name, slug, scheme, id, owner, projectId, backends } = identity;
  function check(value, regex) {
    if (
      typeof value !== "string" ||
      !regex.test(value) ||
      /example|placeholder|changeme|your-org|^app$|\.invalid/i.test(value)
    )
      throw Error("Identidade inválida ou provisória");
  }
  check(name, /^.{2,32}$/);
  check(slug, /^[a-z][a-z0-9-]+$/);
  check(scheme, /^[a-z][a-z0-9-]+$/);
  check(id, /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/);
  if (!smoke) {
    check(owner, /^[\w-]+$/);
    check(
      projectId,
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    );
    if (EAS_BUILD_PROJECT_ID && projectId !== EAS_BUILD_PROJECT_ID)
      throw Error("Projeto EAS divergente");
    const hosts = ["dev", "staging", "prod"].map((k) => {
      check(backends[k], /^https:\/\/[a-z0-9.-]+$/);
      return new URL(backends[k]).hostname;
    });
    if (new Set(hosts).size !== 3) throw Error("Backends compartilhados");
    config.owner = owner;
    config.extra = {
      ...config.extra,
      eas: { projectId },
      backend: backends[APP_VARIANT],
    };
  }
  return {
    ...config,
    name: name + suffix,
    slug,
    scheme: scheme + suffix,
    ios: { ...config.ios, bundleIdentifier: id + suffix },
    android: {
      ...config.android,
      package: id + suffix,
      blockedPermissions: [
        "SYSTEM_ALERT_WINDOW",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "RECORD_AUDIO",
      ].map((p) => "android.permission." + p),
    },
  };
};
