import { execSync } from "child_process";
import { checkbox } from "@inquirer/prompts";
import chalk from "chalk";

const CWD = process.cwd();

function isGitRepo(path) {
  try {
    execSync(`git -C ${path} rev-parse --is-inside-work-tree`, {
      encoding: "utf-8",
    });
    return true;
  } catch (error) {
    return false;
  }
}

if (!isGitRepo(CWD)) {
  console.error(chalk.yellow("Aborted. Not a git repository"));
  process.exit(1);
}

const branches = execSync(`git -C ${CWD} branch`, { encoding: "utf-8" })
  .split("\n")
  .map((line) => line.trim())
  .filter(Boolean);

const choices = branches.map((branch) => {
  if (branch.startsWith("*")) {
    const currentBranch = branch.slice(1).trim();
    return {
      name: currentBranch,
      value: currentBranch,
      disabled: "(current)",
    };
  } else if (["main", "master", "develop"].includes(branch)) {
    return {
      name: branch,
      value: branch,
      disabled: "(protected)",
    };
  }
  return {
    name: branch,
    value: branch,
  };
});

if (!choices.filter((choice) => !choice.disabled).length) {
  console.error(chalk.yellow("Aborted. No branches to delete"));
  process.exit(1);
}

const selectedBranches = await checkbox({
  pageSize: 20,
  message: "Select branches to delete",
  choices,
});

execSync(`git -C ${CWD} branch -D ${selectedBranches.join(" ")}`, {
  stdio: "inherit",
});

console.log(
  chalk.green(`Deleted ${selectedBranches.length} branches. Current branches:`)
);
execSync(`git -C ${CWD} branch`, { stdio: "inherit" });
