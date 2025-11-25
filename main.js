const addRowBtn = document.getElementById("add-row-btn");
const removeRowBtn = document.getElementById("remove-row-btn");
const todoTable = document.getElementById("todo-table");

const input = document.querySelector(".container input");
const addTaskBtn = document.querySelector(".container button");
const saveBtn = document.getElementById("save-data-btn"); 
const resetButton = document.getElementById("reset-button"); 

const messageBox = document.getElementById("custom-message");
const messageText = document.getElementById("message-text");

const confirmModal = document.getElementById("confirm-modal");
const confirmText = document.getElementById("confirm-text");
const confirmYesBtn = document.getElementById("confirm-yes");
const confirmNoBtn = document.getElementById("confirm-no");

const welcomeModal = document.getElementById("welcome-modal");
const welcomeCloseBtn = document.getElementById("welcome-close-btn");

let currentCell = null;

const HIDE_DELAY = 150; 
const STORAGE_KEY = 'todoTableData'; 
let clickTimeout = null;


function showMessage(message) {
    messageText.textContent = message;
    messageBox.classList.remove('modal-hidden');
    messageBox.classList.add('modal-visible');

    setTimeout(() => {
        messageBox.classList.remove('modal-visible');
        messageBox.classList.add('modal-hidden');
    }, 3000); 
}

function showWelcomeModal() {
    welcomeModal.classList.remove('modal-hidden');
    welcomeModal.classList.add('modal-visible');

    welcomeCloseBtn.addEventListener('click', () => {
        welcomeModal.classList.remove('modal-visible');
        welcomeModal.classList.add('modal-hidden');
    });
}

function showConfirmModal(message) {
    return new Promise(resolve => {
        confirmText.textContent = message;
        confirmModal.classList.remove('modal-hidden');
        confirmModal.classList.add('modal-visible');

        const handleYes = () => {
            confirmModal.classList.remove('modal-visible');
            confirmModal.classList.add('modal-hidden');
            confirmYesBtn.removeEventListener('click', handleYes);
            confirmNoBtn.removeEventListener('click', handleNo);
            resolve(true);
        };

        const handleNo = () => {
            confirmModal.classList.remove('modal-visible');
            confirmModal.classList.add('modal-hidden');
            confirmYesBtn.removeEventListener('click', handleYes);
            confirmNoBtn.removeEventListener('click', handleNo);
            resolve(false);
        };

        confirmYesBtn.addEventListener('click', handleYes);
        confirmNoBtn.addEventListener('click', handleNo);
    });
}


function saveTableData() {
    const rows = [];
    const tableRows = todoTable.querySelectorAll('tr');

    for (let i = 1; i < tableRows.length; i++) {
        const row = tableRows[i];
        const rowData = [];
        row.querySelectorAll('td').forEach(td => {
            const label = td.querySelector('.label');
            rowData.push({
                text: label.textContent,
                style: label.style.textDecoration,
            });
        });
        rows.push(rowData);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    showMessage("Data saved successfully!");
}

function loadTableData() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    
    if (!savedData) {
        bindActionIcons();
        handleHoverBoxInteractions();
        bindCellEvents();
        return;
    }

    try {
        const rowsData = JSON.parse(savedData);
        
        while (todoTable.rows.length > 1) {
             todoTable.deleteRow(1);
        }
        
        rowsData.forEach(rowData => {
            const row = document.createElement("tr");
            rowData.forEach(cellData => {
                const td = document.createElement("td");
                
                const label = document.createElement("span");
                label.classList.add("label");
                label.textContent = cellData.text;
                label.style.textDecoration = cellData.style;
                td.appendChild(label);

                const hoverBox = document.createElement("div");
                hoverBox.classList.add("hover-box");
                const allIconsContainer = document.createElement("div");
                allIconsContainer.classList.add("all-icons-container");
                
                const trash = document.createElement("div");
                trash.classList.add("icon", "trash");
                trash.innerHTML = "<i class='bx bx-trash'></i>";
                trash.dataset.tooltip = "Delete Task"; 
                
                const edit = document.createElement("div"); 
                edit.classList.add("icon", "edit");
                edit.innerHTML = "<i class='bx bx-edit'></i>";
                edit.dataset.tooltip = "Edit Task"; 

                allIconsContainer.appendChild(trash);
                allIconsContainer.appendChild(edit);

                hoverBox.appendChild(allIconsContainer);
                td.appendChild(hoverBox);
                row.appendChild(td);
            });
            todoTable.appendChild(row);
        });
        
        bindActionIcons();
        handleHoverBoxInteractions();
        bindCellEvents();
        
    } catch (e) {
        console.error("Error loading data:", e);
    }
}
window.addEventListener('load', loadTableData); 


async function resetPage() {
    const confirmation = await showConfirmModal("Are you sure you want to reset everything? All saved data will be cleared.");
    
    if (confirmation) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.reload();
    }
}


function disableHoverOnce(td) {
  td.classList.add("disable-hover");
  
  let hoverTimeout;
  
  const handleMouseLeave = () => {
    hoverTimeout = setTimeout(() => {
        td.classList.remove("disable-hover");
        td.removeEventListener("mouseenter", handleMouseEnter);
        td.removeEventListener("mouseleave", handleMouseLeave, { once: true });
    }, HIDE_DELAY); 
  };
  
  const handleMouseEnter = () => {
    clearTimeout(hoverTimeout);
  };
  
  td.addEventListener("mouseleave", handleMouseLeave, { once: true });
  td.addEventListener("mouseenter", handleMouseEnter);
}


function resetCellBg(td) {
  td.classList.remove("trash-bg", "edit-bg", "done-bg");
}


function handleHoverBoxInteractions() {
  const allIconsContainers = document.querySelectorAll(".all-icons-container");
  
  allIconsContainers.forEach(container => {
    const td = container.closest('td');

    container.addEventListener("click", () => {
       
    });

  });
}


function handleEditTask(td) {
  currentCell = td;
  const label = td.querySelector(".label");
  input.value = label.textContent;
  input.focus();
  input.dataset.editing = "true";
  td.classList.remove("trash-bg", "done-bg"); 
  disableHoverOnce(td); 
}


function handleCompleteTask(td) {
  const label = td.querySelector(".label");
  
  if (label.style.textDecoration === "line-through") {
    label.style.textDecoration = "none";
  } else {
    label.style.textDecoration = "line-through";
  }
  
  td.classList.remove("edit-bg", "trash-bg");
  disableHoverOnce(td); 
}


function handleSingleClick(td) {
    const label = td.querySelector(".label");
    const text = label.textContent.trim();
    
    if (text === "") {
        handleEditTask(td); 
        input.dataset.editing = "false"; 
    } else {
        handleCompleteTask(td); 
    }
}


function bindCellEvents() {
    const contentCells = todoTable.querySelectorAll('td'); 

    contentCells.forEach(td => {
        const isProtectedCell = td.closest('tr').rowIndex === 0 || td.cellIndex === 0;

        td.removeEventListener('dblclick', handleEditTask); 
        td.addEventListener('dblclick', function() {
            if (isProtectedCell) {
                 handleEditTask(this);
            } else if (td.cellIndex !== 0) {
                 clearTimeout(clickTimeout);
                 handleEditTask(this);
            }
        });

        const label = td.querySelector('.label');
        if (label && !isProtectedCell) {
            label.removeEventListener('click', handleSingleClickLogic);
            label.addEventListener('click', handleSingleClickLogic);
        }
    });
}


function handleSingleClickLogic(e) {
    e.stopPropagation(); 
    const td = e.target.closest('td');

    clearTimeout(clickTimeout);

    clickTimeout = setTimeout(() => {
        handleSingleClick(td);
    }, 200); 
}


function bindActionIcons() {
  const editIcons = document.querySelectorAll(".icon.edit"); 
  const trashIcons = document.querySelectorAll(".icon.trash");
  
  const allIcons = [...editIcons, ...trashIcons];

  allIcons.forEach(icon => {
    icon.addEventListener("click", (e) => {
      const td = e.target.closest("td");
      
      const isProtectedRow = td.closest('tr').rowIndex === 0;
      const isNumberCell = td.cellIndex === 0;
      
      if (isProtectedRow) return;

      if (isNumberCell && icon.classList.contains("trash")) return;
      
      disableHoverOnce(td); 
      resetCellBg(td);

      if (icon.classList.contains("edit")) {
        handleEditTask(td); 
      } else if (icon.classList.contains("trash")) {
        const label = td.querySelector(".label");
        label.textContent = "";
        label.style.textDecoration = "none";
      }
    });
  });
}


addTaskBtn.addEventListener("click", () => {
  if (!currentCell) return;

  const text = input.value.trim();
  if (text === "") return;

  const label = currentCell.querySelector(".label");
  label.textContent = text;
  label.style.textDecoration = "none";

  input.value = "";
  resetCellBg(currentCell); 
  currentCell = null;
});


function getNextRowNumber() {
    const firstCells = todoTable.querySelectorAll("tr td:first-child .label");
    let max = 0; 
    firstCells.forEach(cell => {
      const num = parseInt(cell.textContent);
      if (!isNaN(num) && num > max) max = num;
    });
    return max + 1; 
}

function createRow() {
    const row = document.createElement("tr");
    const newNumber = getNextRowNumber(); 

    for (let i = 0; i < 8; i++) {
      const td = document.createElement("td");

      const label = document.createElement("span");
      label.classList.add("label");
      label.textContent = i === 0 ? newNumber : "";  
      td.appendChild(label);

      const hoverBox = document.createElement("div");
      hoverBox.classList.add("hover-box");
      
      const allIconsContainer = document.createElement("div");
      allIconsContainer.classList.add("all-icons-container");
      
      const trash = document.createElement("div");
      trash.classList.add("icon", "trash");
      trash.innerHTML = "<i class='bx bx-trash'></i>";
      trash.dataset.tooltip = "Delete Task"; 
      
      const edit = document.createElement("div"); 
      edit.classList.add("icon", "edit");
      edit.innerHTML = "<i class='bx bx-edit'></i>";
      edit.dataset.tooltip = "Edit Task"; 

      allIconsContainer.appendChild(trash);
      allIconsContainer.appendChild(edit); 

      hoverBox.appendChild(allIconsContainer);
      
      td.appendChild(hoverBox);
      row.appendChild(td);
    }

    todoTable.appendChild(row);
    bindActionIcons();
    handleHoverBoxInteractions(); 
    bindCellEvents(); 
}


addRowBtn.addEventListener("click", createRow);
removeRowBtn.addEventListener("click", () => {
  const rows = todoTable.querySelectorAll('tr');
  if (rows.length > 1) { 
    todoTable.removeChild(rows[rows.length -1]);
  }
});


if (saveBtn) {
    saveBtn.addEventListener('click', saveTableData);
}

if (resetButton) {
    resetButton.addEventListener('click', resetPage);
}


bindActionIcons();
handleHoverBoxInteractions();
bindCellEvents(); 
showWelcomeModal();

input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTaskBtn.click()
        
    }
})
