document.addEventListener('DOMContentLoaded', () => {
    // --- DOM ELEMENTS ---
    const yearViewContainer = document.getElementById('year-view-container'); // Changed from calendarGrid
    const entryDateEl = document.getElementById('entry-date');
    const entryTitleEl = document.getElementById('entry-title');
    const entryContentEl = document.getElementById('entry-content');
    const entryPlaceholder = document.getElementById('entry-placeholder');
    const entryContentWrapper = document.getElementById('entry-content-wrapper');
    const yearSelect = document.getElementById('year-select');
    const journalStatsEl = document.getElementById('journal-stats');

    // --- GLOBAL STATE ---
    const existingEntries = new Set();
    let sortedEntries = []; // For keyboard navigation
    let currentEntryDate = null; // Track the currently viewed entry
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    let activeDayElement = null;

    async function loadEntryManifest() {
        try {
            const response = await fetch('./file-manifest.txt');
            if (!response.ok) {
                throw new Error('Manifest file not found. Please run "python3 generate_manifest.py" from the project root.');
            }
            const text = await response.text();
            text.split('\n').forEach(line => {
                if (line.trim()) {
                    existingEntries.add(line.trim());
                }
            });
            // --- NEW: Create a sorted array for navigation ---
            sortedEntries = [...existingEntries].sort();
        } catch (error) {
            console.error(error);
            journalStatsEl.textContent = `Error: ${error.message}`;
        }
    }

    function populateSelectors() {
        if (existingEntries.size === 0) return;
        const years = [...new Set([...existingEntries].map(date => date.substring(0, 4)))];
        years.sort();
        years.forEach(year => {
            const option = new Option(year, year);
            yearSelect.add(option);
        });
    }

    // --- NEW: Function to generate the entire year view ---
    function generateYearView(year) {
        yearViewContainer.innerHTML = ''; // Clear previous view

        for (let month = 0; month < 12; month++) {
            const monthContainer = document.createElement('div');
            monthContainer.className = 'month-container';

            const monthTitle = document.createElement('h3');
            monthTitle.className = 'month-title';
            monthTitle.textContent = months[month];
            monthContainer.appendChild(monthTitle);
            
            const calendarHeader = document.createElement('div');
            calendarHeader.className = 'calendar-header';
            ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(day => {
                const dayHeader = document.createElement('div');
                dayHeader.textContent = day;
                calendarHeader.appendChild(dayHeader);
            });
            monthContainer.appendChild(calendarHeader);

            const calendarGrid = document.createElement('div');
            calendarGrid.className = 'calendar-grid';

            const startDayOfWeek = new Date(year, month, 1).getDay();
            for (let i = 0; i < startDayOfWeek; i++) {
                calendarGrid.appendChild(document.createElement('div'));
            }

            const daysInMonth = new Date(year, month + 1, 0).getDate();
            for (let day = 1; day <= daysInMonth; day++) {
                const dayEl = document.createElement('div');
                dayEl.classList.add('day');
                dayEl.textContent = day;
                const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

                if (existingEntries.has(dateString)) {
                    dayEl.classList.add('has-entry');
                    dayEl.dataset.date = dateString;
                    dayEl.addEventListener('click', () => loadEntry(dateString, dayEl));
                } else {
                    dayEl.classList.add('no-entry');
                }

                const today = new Date();
                if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
                    dayEl.classList.add('is-today');
                }
                calendarGrid.appendChild(dayEl);
            }
            monthContainer.appendChild(calendarGrid);
            yearViewContainer.appendChild(monthContainer);
        }
    }

    function processMarkdown(rawMarkdown) {
        let title = null;
        let content = rawMarkdown;
        const lines = content.split('\n');
        const headerLineIndex = lines.findIndex(line => line.trim().startsWith('**++'));
        if (headerLineIndex !== -1) {
            const headerLine = lines[headerLineIndex];
            const headerContentMatch = headerLine.match(/\*\*\+\+(.*?)\+\+\*\*/);
            if (headerContentMatch && headerContentMatch[1]) {
                const headerText = headerContentMatch[1].trim();
                const parts = headerText.split(/[:-]/);
                if (parts.length > 1) {
                    title = parts.slice(1).join(' - ').trim();
                }
                const fullHeaderMatch = headerContentMatch[0];
                lines[headerLineIndex] = headerLine.replace(fullHeaderMatch, '').replace(/^\s*[:-]\s*/, '');
            }
        }
        const filteredLines = lines.filter(line => {
            const trimmedLine = line.trim();
            return !trimmedLine.startsWith('# ') && !trimmedLine.startsWith('<!--');
        });
        content = filteredLines.join('\n').trim();
        return { title, content };
    }

    async function loadEntry(dateString, dayEl) {
        try {
            const response = await fetch(`./parsed_journal_entries/daily_entries/${dateString}.md`);
            if (!response.ok) throw new Error(`Entry file not found for date ${dateString}.`);
            const rawMarkdown = await response.text();
            
            const processed = processMarkdown(rawMarkdown);
            const htmlContent = marked.parse(processed.content);

            const date = new Date(dateString + 'T00:00:00');
            entryDateEl.textContent = date.toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            entryTitleEl.textContent = processed.title || '';
            entryContentEl.innerHTML = htmlContent;
            
            entryPlaceholder.classList.add('hidden');
            entryContentWrapper.classList.remove('hidden');

            if (activeDayElement) activeDayElement.classList.remove('active');
            activeDayElement = dayEl;
            activeDayElement.classList.add('active');

            // --- NEW: Update global state for navigation ---
            currentEntryDate = dateString;

        } catch (error) {
            console.error('Failed to load entry:', error);
            entryContentEl.innerHTML = `<p>Sorry, couldn't load the entry. ${error.message}</p>`;
        }
    }

    function handleSelectorChange() {
        const selectedYear = parseInt(yearSelect.value);
        generateYearView(selectedYear); // Changed from generateCalendar
    }
    
    // --- NEW: Keyboard navigation handler ---
    function handleKeyPress(e) {
        if (sortedEntries.length === 0 || !currentEntryDate) return;

        const currentIndex = sortedEntries.indexOf(currentEntryDate);
        let nextIndex = -1;

        // Navigate forward with 'd' or 'ArrowRight'
        if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
            if (currentIndex < sortedEntries.length - 1) {
                nextIndex = currentIndex + 1;
            }
        } 
        // Navigate backward with 'w', 'a', or 'ArrowLeft'
        else if (e.key === 'w' || e.key === 'W' || e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
            if (currentIndex > 0) {
                nextIndex = currentIndex - 1;
            }
        }

        if (nextIndex !== -1) {
            e.preventDefault(); // Stop default browser action (like scrolling)
            const nextDate = sortedEntries[nextIndex];
            // Find the DOM element for the next date to pass to loadEntry
            const nextDayEl = document.querySelector(`.day[data-date="${nextDate}"]`);
            if (nextDayEl) {
                loadEntry(nextDate, nextDayEl);
                nextDayEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }

    async function init() {
        await loadEntryManifest();
        
        journalStatsEl.textContent = `${existingEntries.size} entries found.`;
        
        populateSelectors();
        
        if (existingEntries.size > 0) {
            const latestEntry = sortedEntries[sortedEntries.length - 1]; // Use sorted array
            const latestDate = new Date(latestEntry + 'T00:00:00');
            yearSelect.value = latestDate.getFullYear();
        } else {
            const today = new Date();
            if (yearSelect.options.length > 0) {
                yearSelect.value = today.getFullYear();
            }
        }

        handleSelectorChange();
        yearSelect.addEventListener('change', handleSelectorChange);
        
        // --- NEW: Add keyboard listener ---
        document.addEventListener('keydown', handleKeyPress);
    }

    init();
});