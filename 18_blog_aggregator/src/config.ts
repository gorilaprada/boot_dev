import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
  dbUrl: string;
  currentUserName: string;
};

export function setUser(userName: string): void {
  const config = readConfig();
  config.currentUserName = userName;
  writeConfig(config);
};

function validateConfig(rawConfig: any): Config {
  if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
    throw new Error("db_url is required in config file");
  };

  return {
    dbUrl: rawConfig.db_url,
    currentUserName: rawConfig.current_user_name ?? "",
  };
}

export function readConfig(): Config {
  const configFilePath = getConfigFilePath();

  const data = fs.readFileSync(configFilePath, "utf-8");
  const rawConfig = JSON.parse(data);

  return validateConfig(rawConfig);
};

function getConfigFilePath(): string {
  const configFileName = ".gatorconfig.json"
  const homeDir = os.homedir();
  return path.join(homeDir, configFileName);
};

function writeConfig(cfg: Config): void {
  const configFilePath = getConfigFilePath();

  const rawConfig = {
    db_url: cfg.dbUrl,
    current_user_name: cfg.currentUserName,
  };

  const data = JSON.stringify(rawConfig, null, 2);

  fs.writeFileSync(configFilePath, data, { encoding: "utf-8" });
};
