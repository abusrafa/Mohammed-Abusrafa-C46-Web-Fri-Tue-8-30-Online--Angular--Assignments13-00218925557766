
//dom
const addBtn= document.getElementById("add-task-btn") as HTMLButtonElement
const modal =document.getElementById("modal-overlay") as HTMLElement
const closeBtn= document.getElementById("close-modal-btn") as HTMLButtonElement
const cancelBtn= document.getElementById("cancel-btn") as HTMLButtonElement
const form = document.getElementById("task-form") as HTMLFormElement

const titleInput= document.getElementById("task-title") as HTMLInputElement
const descInput= document.getElementById("task-description") as HTMLInputElement
const priorityInput= document.getElementById("task-priority") as HTMLSelectElement
const dateInput = document.getElementById("task-due-date") as HTMLInputElement

addBtn.onclick=()=>modal.classList.remove("hidden")
closeBtn.onclick=closeModal;
cancelBtn.onclick=closeModal;

function closeModal() {
  modal.classList.add("hidden");
  form.reset();
}

type column = "todo" | "in-progress" | "completed";

interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  date: string;
}

interface Tasks{
    todo: Task[];
    "in-progress": Task[];
    completed: Task[];
}

// let tasks:Tasks={
//     todo: [],
//     "in-progress": [],
//     completed: [],
// }

let tasks: Tasks = JSON.parse(localStorage.getItem("tasks") || '{"todo":[], "in-progress":[], "completed":[]}');



form.addEventListener("submit", (e:Event)=>{
    e.preventDefault();
    addTask();
});
    
// function addTask(){
//     const task :Task={
//         id: Date.now(),
//         title:titleInput.value,
//         description:descInput.value,
//         priority:priorityInput.value,
//         date:dateInput.value
//     }
//     tasks.todo.push(task);
//     save();
//     closeModal();
//      render();
    
// }

function addTask() {
    if (editingTaskId) {

        const task = tasks[editingTaskId.col].find(t => t.id === editingTaskId!.id);
        if (task) {
            task.title = titleInput.value;
            task.description = descInput.value;
            task.priority = priorityInput.value;
            task.date = dateInput.value;
        }
        editingTaskId = null;
    } else {
        
        const task: Task = {
            id: Date.now(),
            title: titleInput.value,
            description: descInput.value,
            priority: priorityInput.value,
            date: dateInput.value,
        };
        tasks.todo.push(task);
    }

    save();
    closeModal();
    render();
    
    const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    if (submitBtn) submitBtn.textContent = "Add Task";
}












let editingTaskId: { col: column, id: number } | null = null;

function editTask(col: column, id: number): void {
    const task = tasks[col].find(t => t.id === id);
    if (!task) return;

    titleInput.value = task.title;
    descInput.value = task.description;
    priorityInput.value = task.priority;
    dateInput.value = task.date;

    editingTaskId = { col, id };
    modal.classList.remove("hidden");
    
    const submitBtn = form.querySelector('button[type="submit"]') as HTMLButtonElement;
    if (submitBtn) submitBtn.textContent = "Update Task";
}


function render(): void{
    

    const allTasksSorted = [
        ...tasks.todo, 
        ...tasks["in-progress"], 
        ...tasks.completed
    ].sort((a, b) => a.id - b.id);



    ["todo", "in-progress", "completed"].forEach(col=>{
        const container= document.getElementById(`tasks-${col}`) as HTMLElement
        container.innerHTML="";

        const countEL=document.querySelector(`[data-status='${col}'] p`);

        if (countEL) countEL.textContent = `${tasks[col as column].length} Tasks`

        if (tasks[col as column].length === 0) {
            container.innerHTML = `
                <div class="flex flex-col items-center justify-center py-12 text-center opacity-40">
                    <div class="bg-slate-100 p-4 rounded-2xl mb-4">
                        <i class="fa-solid fa-folder-open text-4xl text-slate-400"></i>
                    </div>
                    <h3 class="text-slate-600 font-semibold mb-1">No tasks yet</h3>
                    <p class="text-slate-400 text-sm">Click + to add one</p>
                </div>
            `;
        } else {
            tasks[col as column].forEach(task => {

                const taskIndex = allTasksSorted.findIndex(t => t.id === task.id) + 1;
                const taskNumberDisplay = `#${("000" + taskIndex).slice(-3)}`;
                const titleDecoration = (col === "completed") ? "line-through text-slate-400" : "text-slate-800";

                container.innerHTML += `
            <div
                class="group bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all duration-200 ring-2 ring-red-100 border-red-200"
                data-task-id="${task.id}"
              >
                <!-- Top Bar -->
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-slate-300"></span>
                    <span
                      class="text-[10px] font-medium text-slate-400 uppercase tracking-wider"
                      >${taskNumberDisplay}</span
                    >
                  </div>
                  <div
                    class="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <button
                      class="edit-btn text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"onclick="editTask('${col}', ${task.id})"
                      data-task-id="${task.id}"
                      title="Edit task"
                    >
                      <i
                        class="fa-solid fa-pen text-xs pointer-events-none"
                      ></i>
                    </button>
                    <button
                      class="delete-btn text-slate-400 hover:text-red-500 hover:bg-red-50 w-7 h-7 rounded-lg flex items-center justify-center transition-colors"  onclick="deleteTask('${col}', ${task.id})"
                      data-task-id="${task.id}"
                      title="Delete task"
                    >
                      <i
                        class="fa-solid fa-trash-can text-xs pointer-events-none"
                      ></i>
                    </button>
                  </div>
                </div>

                <!-- Title -->
                <h3 class="font-semibold text-slate-800 mb-2 leading-snug ${titleDecoration}">
                  ${task.title}
                </h3>

                <!-- Description -->

                <p
                  class="text-slate-500 text-sm mb-4 leading-relaxed line-clamp-2"
                >
                  ${task.description}
                </p>

                <!-- Tags Row -->
                <div class="flex flex-wrap items-center gap-2 mb-4">
                  <!-- Priority Badge -->
                  <span
                    class="${PriorityColor(task.priority)} text-[10px] font-semibold px-2 py-1 rounded-full flex items-center gap-1.5 uppercase tracking-wide"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                    ${task.priority}
                  </span>

                ${dueDateStatus(task.date)}
                </div>

                <!-- Meta Info -->
                <div
                  class="flex items-center gap-3 text-xs text-slate-400 pb-3 mb-3 border-b border-slate-100"
                >
                  <div class="flex items-center gap-1.5 text-red-500">
                    <i class="fa-regular fa-calendar"></i>
                    <span>${formatDateShort(task.date)}</span>
                  </div>

                  <div
                    class="flex items-center gap-1.5"
                    title="Created 1/21/2026, 8:16:46 AM"
                  >
                    <i class="fa-regular fa-clock"></i>
                    <span>${timeAgo(task.id)}</span>
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="flex flex-wrap gap-2">

                ${col !== "todo" ? ` <button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5
                    hover:scale-105 active:scale-95 bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-700" onclick="moveTask('${col}', 'todo', ${task.id})"
                    data-task-id="${task.id}"
                    data-status="todo"
                  >
                    <i
                      class="fa-solid fa-arrow-rotate-left pointer-events-none"
                    ></i>
                    <span class="pointer-events-none">To Do</span>
                  </button>` : ""}

                   ${col !== "in-progress" ? `
                  <button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-amber-100 text-amber-700 hover:bg-amber-200" onclick="moveTask('${col}', 'in-progress', ${task.id})"
                    data-task-id="${task.id}"
                    data-status="in-progress"
                  >
                    <i class="fa-solid fa-play pointer-events-none"></i>
                    <span class="pointer-events-none">Start</span>
                  </button>`: ""}
                  

                  ${col !== "completed" ? `
                  <button
                    class="status-btn text-[11px] px-3 py-2 rounded-lg font-semibold transition-all duration-200 flex items-center gap-1.5 hover:scale-105 active:scale-95 bg-emerald-100 text-emerald-700 hover:bg-emerald-200" onclick="moveTask('${col}', 'completed', ${task.id})"
                    data-task-id="${task.id}"
                    data-status="completed"
                  >
                    <i class="fa-solid fa-check pointer-events-none"></i>
                    <span class="pointer-events-none">Complete</span>
                  </button>`: ""}
                </div>
              </div>
            
            `;
            })
        }
    
    })

}


function moveTask(from:column, to:column, id:number):void{
    const task =tasks[from].find(i=>i.id===id)
    if(!task)return;
    tasks[from] =tasks[from].filter(i=>i.id!==id); 
    tasks[to].push(task);
    save();
    render();
}

// function deleteTask(column:column, id:number):void{
//     const taskIndex= tasks[column].findIndex(i=>i.id===id);
//     if(taskIndex===-1)return;
//     tasks[column].splice(taskIndex,1)
//     save();
//     render();
// }



function deleteTask(column:column, id:number):void {
    tasks[column]=
    tasks[column].filter(t=>t.id!==id);
    save();
    render();
}


function PriorityColor(priority: string): string {
    switch (priority.toLowerCase()) {
        case 'high':
            return 'bg-red-50 text-red-600 ';
        case 'medium':
            return 'bg-amber-50 text-amber-600 ';
        case 'low':
            return 'bg-blue-50 text-blue-600 ';
        default:
            return 'bg-slate-50 text-slate-600';
    }
}

function timeAgo(timestamp: number): string {
    const now = Date.now();
    const seconds = Math.floor((now - timestamp) / 1000);

    if (seconds < 60) return "Just now";
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}


function dueDateStatus(dueDateStr: string): string {
    if (!dueDateStr) return ""; 

    const now = new Date();
    const dueDate = new Date(dueDateStr);
    
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 2) {
        return "";
    } else if (diffDays <= 2 && diffDays > 0) {
        return `
            <span class="bg-orange-100 text-orange-600 text-[10px] font-semibold px-2 py-1 rounded-full uppercase tracking-wide">
                Due Soon
            </span>`;
    } else {
        return `
            <span class="bg-red-100 text-red-600 text-[10px] font-semibold px-2 py-1 rounded-full uppercase tracking-wide flex items-center gap-1">
                <i class="fa-solid fa-triangle-exclamation"></i>
                Overdue
            </span>`;
    }
}

function formatDateShort(dateStr: string): string {
    if (!dateStr) return "No Date";
    
    const date = new Date(dateStr);

    return new Intl.DateTimeFormat('en-US', { 
        month: 'short', 
        day: 'numeric' 
    }).format(date);
}


function save(): void  {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

setInterval(() => {
    render();
}, 60000); 


render();