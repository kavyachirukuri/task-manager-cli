const fs = require("fs");
const yargs = require("yargs/yargs");
const { hideBin } = require("yargs/helpers");

const argv = yargs(hideBin(process.argv));

const tasksFile = "tasks.json";
console.log("tasksFile", tasksFile);
// helper function to read tasks from the file
const readTasks = () => {
  try {
    const dataBuffer = fs.readFileSync(tasksFile);
    const dataJSON = dataBuffer.toString();
    return JSON.parse(dataJSON);
  } catch (error) {
    return [];
  }
};

// Helper function to save tasks to the file
const saveTasks = (tasks) => {
  const dataJSON = JSON.stringify(tasks, null, 2);
  fs.writeFileSync(tasksFile, dataJSON);
};

argv.command({
  command: "add",
  describe: "Add a new task",
  builder: {
    description: {
      describe: "Task description",
      demandOption: true,
      type: "string",
    },
  },
  handler(argv) {
    const tasks = readTasks();
    const newTask = {
      id: tasks.length + 1,
      decription: argv.description,
      completed: false,
    };
    tasks.push(newTask);
    saveTasks(tasks);
    console.log(`Task "${argv.description}" added successfully!`);
  },
});

// Command to list all tasks
argv.command({
  command: "list",
  describe: "List all tasks",
  handler() {
    const tasks = readTasks();
    if (tasks.length === 0) {
      console.log("No tasks avaialble");
      return;
    }
    console.log("Task List:");
    tasks.forEach((task) => {
      console.log(
        `${task.id}. ${task.description} - ${
          task.completed ? "Completed" : "Not Completed"
        }`
      );
    });
  },
});

// Command to mark a task as completed
argv.command({
  command: "complete",
  describe: "Mark a task as completed",
  builder: {
    id: {
      describe: "Task ID to mark as completed",
      demandOption: true,
      type: Number,
    },
  },
  handler(argv) {
    const tasks = readTasks();
    const task = tasks.find((task) => task.id === argv.id);
    if (!task) {
      console.log("Task not found!");
      return;
    }
    task.completed = true;
    saveTasks(tasks);
    console.log(`Task ${argv.id} marked as completed!`);
  },
});

// Command to remove a task
argv.command({
  command: "remove",
  describe: "Remove a task",
  builder: {
    id: {
      describe: "Task ID to remove",
      demandOption: true,
      type: Number,
    },
  },
  handler(argv) {
    const tasks = readTasks();
    const updatedTasks = tasks.filter((task) => task.id !== argv.id);
    if (updatedTasks.length === tasks.length) {
      console.log("Task not found!");
      return;
    }
    saveTasks(updatedTasks);
    console.log(`Task ${argv.id} removed successfully!`);
  },
});

// Parse command-line arguments
argv.parse();
