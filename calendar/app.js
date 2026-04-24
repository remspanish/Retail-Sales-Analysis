(() => {
  const STORAGE_KEY = "simple-calendar-events";
  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const titleEl = document.getElementById("title");
  const gridEl = document.getElementById("grid");
  const panelEl = document.getElementById("panel");
  const panelDateEl = document.getElementById("panel-date");
  const eventListEl = document.getElementById("event-list");
  const eventFormEl = document.getElementById("event-form");
  const eventInputEl = document.getElementById("event-title");

  const today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedKey = null;

  const loadEvents = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  };

  const saveEvents = (events) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  };

  let events = loadEvents();

  const dateKey = (year, month, day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const isToday = (year, month, day) =>
    year === today.getFullYear() &&
    month === today.getMonth() &&
    day === today.getDate();

  const render = () => {
    titleEl.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;
    gridEl.innerHTML = "";

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      const cell = document.createElement("div");
      cell.className = "cell";
      cell.setAttribute("role", "gridcell");

      let cellYear = viewYear;
      let cellMonth = viewMonth;
      let cellDay;

      if (i < firstDay) {
        cellDay = daysInPrevMonth - firstDay + i + 1;
        cellMonth = viewMonth - 1;
        if (cellMonth < 0) { cellMonth = 11; cellYear -= 1; }
        cell.classList.add("other-month");
      } else if (i >= firstDay + daysInMonth) {
        cellDay = i - firstDay - daysInMonth + 1;
        cellMonth = viewMonth + 1;
        if (cellMonth > 11) { cellMonth = 0; cellYear += 1; }
        cell.classList.add("other-month");
      } else {
        cellDay = i - firstDay + 1;
      }

      const key = dateKey(cellYear, cellMonth, cellDay);
      cell.dataset.key = key;
      cell.dataset.year = cellYear;
      cell.dataset.month = cellMonth;
      cell.dataset.day = cellDay;

      if (isToday(cellYear, cellMonth, cellDay)) cell.classList.add("today");
      if (key === selectedKey) cell.classList.add("selected");

      const dayNum = document.createElement("span");
      dayNum.className = "day-num";
      dayNum.textContent = cellDay;
      cell.appendChild(dayNum);

      const dayEvents = events[key] || [];
      if (dayEvents.length > 0) {
        const dots = document.createElement("div");
        dots.className = "dots";
        const visible = Math.min(dayEvents.length, 3);
        for (let d = 0; d < visible; d++) {
          const dot = document.createElement("span");
          dot.className = "dot";
          dots.appendChild(dot);
        }
        if (dayEvents.length > 3) {
          const count = document.createElement("span");
          count.className = "count";
          count.textContent = `+${dayEvents.length - 3}`;
          dots.appendChild(count);
        }
        cell.appendChild(dots);
      }

      cell.addEventListener("click", () => openPanel(cellYear, cellMonth, cellDay));
      gridEl.appendChild(cell);
    }
  };

  const openPanel = (year, month, day) => {
    if (year !== viewYear || month !== viewMonth) {
      viewYear = year;
      viewMonth = month;
    }
    selectedKey = dateKey(year, month, day);
    const displayDate = new Date(year, month, day);
    panelDateEl.textContent = displayDate.toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric"
    });
    renderEvents();
    panelEl.hidden = false;
    eventInputEl.value = "";
    eventInputEl.focus();
    render();
  };

  const closePanel = () => {
    panelEl.hidden = true;
    selectedKey = null;
    render();
  };

  const renderEvents = () => {
    eventListEl.innerHTML = "";
    const dayEvents = events[selectedKey] || [];
    if (dayEvents.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "No events yet";
      eventListEl.appendChild(li);
      return;
    }
    dayEvents.forEach((title, idx) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = title;
      li.appendChild(text);
      const del = document.createElement("button");
      del.className = "delete-btn";
      del.setAttribute("aria-label", "Delete event");
      del.textContent = "✕";
      del.addEventListener("click", () => deleteEvent(idx));
      li.appendChild(del);
      eventListEl.appendChild(li);
    });
  };

  const addEvent = (title) => {
    if (!selectedKey || !title.trim()) return;
    const list = events[selectedKey] || [];
    list.push(title.trim());
    events[selectedKey] = list;
    saveEvents(events);
    renderEvents();
    render();
  };

  const deleteEvent = (idx) => {
    const list = events[selectedKey] || [];
    list.splice(idx, 1);
    if (list.length === 0) delete events[selectedKey];
    else events[selectedKey] = list;
    saveEvents(events);
    renderEvents();
    render();
  };

  document.getElementById("prev").addEventListener("click", () => {
    viewMonth -= 1;
    if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
    render();
  });

  document.getElementById("next").addEventListener("click", () => {
    viewMonth += 1;
    if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
    render();
  });

  document.getElementById("today").addEventListener("click", () => {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    render();
  });

  document.getElementById("close-panel").addEventListener("click", closePanel);

  eventFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    addEvent(eventInputEl.value);
    eventInputEl.value = "";
    eventInputEl.focus();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panelEl.hidden) closePanel();
  });

  render();
})();
