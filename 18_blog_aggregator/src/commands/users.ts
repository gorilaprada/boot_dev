import { setUser, readConfig } from "src/config";
import { getUserByName, createUser, getUsers } from "src/lib/db/queries/users";

export async function handlerLogin(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`Usage: ${cmdName} <name>`);
  }

  const userName = args[0];
  const nameCheck = await getUserByName(userName);
  if (!nameCheck) {
    throw new Error("Username does not exist");
  }

  setUser(userName);
  console.log(`User switched to: ${userName}`);
}

export async function handlerRegister(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 1) {
    throw new Error(`Usage: ${cmdName} <name>`);
  }

  const userName = args[0];
  const user = await createUser(userName);
  if (!user) {
    throw new Error("Username already taken");
  }
  setUser(user.name);

  console.log(`User: ${user.name} was created at ${user.createdAt}`);
  console.log(`Username has been set to: ${user.name}`);
}

export async function handlerListUsers(cmdName: string, ...args: string[]): Promise<void> {
  if (args.length !== 0) {
    throw new Error(`Usage: ${cmdName}`);
  }

  const users = await getUsers();
  const currentUser = readConfig().currentUserName;
  for (const user of users) {
    if (user.name === currentUser) {
      console.log(`* ${user.name} (current)`)
      continue;
    }

    console.log(`* ${user.name}`);
  }
}

