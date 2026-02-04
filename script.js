
  const openBtn = document.getElementById("openBtn");
  const closeBtn = document.getElementById("closeBtn");
  const modal = document.getElementById("taskModal");

  openBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
  });

  closeBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });


  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.add("hidden");
    }
  });




document.addEventListener("DOMContentLoaded", () => {
  const taskTimeSelect = document.getElementById("taskTime");

  for (let h = 0; h <= 6; h++) {
    for (let m = 0; m < 60; m += 5) {
      if (h === 6 && m > 0) continue;

      const hr = h.toString().padStart(2, "0");
      const min = m.toString().padStart(2, "0");
      const option = document.createElement("option");
      option.value = `${hr}:${min}`;
      option.textContent = `${hr} hr ${min} min`;
      taskTimeSelect.appendChild(option);
    }
  }
});









let tasks = [];


const todoCol = document.getElementById("todoCol");


const savedTasks = localStorage.getItem("tasks");
if (savedTasks) {
  tasks = JSON.parse(savedTasks);
  tasks.forEach(task => renderTaskCard(task));
}


const saveTaskBtn = document.getElementById("saveTaskBtn");
saveTaskBtn.addEventListener("click", () => {
  const title = document.getElementById("taskTitle").value.trim();
  const description = document.getElementById("taskDescription").value.trim();
  const time = document.getElementById("taskTime").value;

  if (!title) return alert("Task title is required!");
  if (time === "00:00") return alert("Time period to complete task is required");
  if (!description) return alert("Task description cannot be empty");


  const [hours, minutes] = time.split(":").map(Number);
  const durationMinutes = hours * 60 + minutes;

  const task = {
    title,
    description,
    time,
    duration: durationMinutes,
    createdAt: new Date().getTime(),
    status: "todo"
  };

  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));


  renderTaskCard(task);

 
  modal.classList.add("hidden");
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskDescription").value = "";
  document.getElementById("taskTime").selectedIndex = 0;
});


function renderTaskCard(task) {
  const taskCard = document.createElement("div");
  taskCard.className = "bg-white p-2 mb-2 rounded shadow cursor-pointer hover:bg-gray-100 inline-flex items-center gap-3";

  const circle = document.createElement("div");
  circle.className = "w-4 h-4 rounded-full bg-green-500";
  task.circleElement = circle;

  const titleSpan = document.createElement("span");
  titleSpan.textContent = task.title;

  taskCard.appendChild(circle);
  taskCard.appendChild(titleSpan);


  taskCard.addEventListener("click", () => openTaskDetails(task));

 
  if (task.status === "todo") todoCol.appendChild(taskCard);
  if (task.status === "inprogress") inProgressCol.appendChild(taskCard);
  if (task.status === "done") doneCol.appendChild(taskCard);

  updateCircle(task);
}



function updateCircle(task) {
  const now = new Date().getTime();
  const elapsedMinutes = (now - task.createdAt) / 60000;
  const remainingPercent = Math.max(0, (task.duration - elapsedMinutes) / task.duration * 100);

  if (remainingPercent > 75) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-green-500";
  } else if (remainingPercent > 50) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-yellow-400";
  } else if (remainingPercent > 0) {
    task.circleElement.className = "w-4 h-4 rounded-full bg-red-500";
  } else {
    task.circleElement.className = "w-4 h-4 rounded-full bg-gray-400"; 
  }
}


setInterval(() => {
  tasks.forEach(task => {
    if (task.status === "todo") updateCircle(task);
  });
}, 10000);


const taskDetailsModal = document.getElementById("taskDetailsModal");
const detailTitle = document.getElementById("detailTitle");
const detailDescription = document.getElementById("detailDescription");
const detailTimeRemaining = document.getElementById("detailTimeRemaining");
const statusSelect = document.getElementById("statusSelect");
const saveStatusBtn = document.getElementById("saveStatusBtn");
const closeDetailsBtn = document.getElementById("closeDetailsBtn");

let currentTask = null;

function openTaskDetails(task) {
  currentTask = task;
  detailTitle.textContent = task.title;
  detailDescription.textContent = task.description;
  statusSelect.value = task.status;

 
  const remainingMinutes = Math.max(0, task.duration - (new Date().getTime() - task.createdAt) / 60000);
  detailTimeRemaining.textContent = `Time Remaining: ${Math.floor(remainingMinutes)} min`;

  taskDetailsModal.classList.remove("hidden");
}



saveStatusBtn.addEventListener("click", () => {
  if (!currentTask) return;

  const oldStatus = currentTask.status;
  const newStatus = statusSelect.value;
  if (oldStatus === newStatus) {
    taskDetailsModal.classList.add("hidden");
    return;
  }


  currentTask.status = newStatus;

 
  localStorage.setItem("tasks", JSON.stringify(tasks));

 
  moveTaskCard(currentTask, oldStatus, newStatus);

  taskDetailsModal.classList.add("hidden");
});



function moveTaskCard(task, oldStatus, newStatus) {
  let oldCol, newCol;
  if (oldStatus === "todo") oldCol = todoCol;
  if (oldStatus === "inprogress") oldCol = inProgressCol;
  if (oldStatus === "done") oldCol = doneCol;

  if (newStatus === "todo") newCol = todoCol;
  if (newStatus === "inprogress") newCol = inProgressCol;
  if (newStatus === "done") newCol = doneCol;

  
  const cards = Array.from(oldCol.children);
  const card = cards.find(c => c.textContent.includes(task.title));
  if (card) oldCol.removeChild(card);
  if (card) newCol.appendChild(card);
}


closeDetailsBtn.addEventListener("click", () => {
  taskDetailsModal.classList.add("hidden");
});



const deleteTaskBtn = document.getElementById("deleteTaskBtn");

deleteTaskBtn.addEventListener("click", () => {
  if (!currentTask) return;

 
  tasks = tasks.filter(t => t !== currentTask);


  localStorage.setItem("tasks", JSON.stringify(tasks));

 
  let col;
  if (currentTask.status === "todo") col = todoCol;
  if (currentTask.status === "inprogress") col = inProgressCol;
  if (currentTask.status === "done") col = doneCol;

  const cards = Array.from(col.children);
  const card = cards.find(c => c.textContent.includes(currentTask.title));
  if (card) col.removeChild(card);


  taskDetailsModal.classList.add("hidden");
  currentTask = null;
});

