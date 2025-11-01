

# JournalViewer

A web-based viewer for your exported Apple Notes journal entries. It parses your notes, organizes them by date, and displays them in a beautiful, interactive calendar interface.


*(Note: You can replace this placeholder image with a screenshot of your actual application.)*

## Features

- **Full Year Calendar View:** Quickly see which days you've written an entry for across an entire year.
- **Automatic Parsing:** A powerful Python script intelligently parses journal entries exported from Apple Notes or similarly formatted Markdown files.
- **Clean & Modern UI:** A beautiful, responsive, dark-mode interface for a pleasant reading experience.
- **Keyboard Navigation:** Easily browse through your entries chronologically using your keyboard's arrow keys (`←` / `→`) or `W`/`A`/`D` keys.
- **Standalone & Private:** Everything runs locally in your browser. Your journal entries are never uploaded to any server.

## Project Workflow

The project uses a two-step process to prepare and display your journal entries:

1.  **Parsing (`journal_parser.py`):** This script reads your raw exported Markdown files (which can contain many entries in one file), splits them into individual entries, and saves each one as a separate file named with its date (e.g., `YYYY-MM-DD.md`).
2.  **Manifest Generation (`generate_manifest.py`):** This script scans the directory of parsed entries and creates a simple text file (`file-manifest.txt`). The web interface reads this manifest to know which dates on the calendar should be highlighted.

## Prerequisites

Before you begin, ensure you have the following installed:
- **Python 3.x**
- **Visual Studio Code**
- The **[Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)** extension for VS Code.

## Setup & Usage

Follow these steps to get your journal up and running.

### Step 1: Clone the Repository

Clone this project to your local machine.

```bash
git clone https://github.com/your-username/your-repository-name.git
cd your-repository-name
```

### Step 2: Install Python Dependencies

The parser script requires a few Python libraries. Install them using pip:

```bash
pip install pandas python-dateutil tqdm
```

### Step 3: Add Your Journal Files

1.  Export your journal notes from Apple Notes as Markdown files.
2.  Create a folder named `input_journal_files` in the project's root directory.
3.  Place all your exported `.md` files inside the `input_journal_files` folder.

Your project structure should now look like this:

```
JournalViewer/
├── css/
├── input_journal_files/   <-- Place your exported journal files here
│   ├── Journal 2023.md
│   └── Journal 2024.md
├── js/
├── generate_manifest.py
├── index.html
├── journal_parser.py
└── README.md
```

### Step 4: Run the Parser Script

Run the parser to process your files. This will create a new `parsed_journal_entries` directory containing one `.md` file for each day an entry was found.

```bash
python3 journal_parser.py --working_dir ./input_journal_files --output_dir ./parsed_journal_entries
```

### Step 5: Generate the File Manifest

Next, run the manifest generator. This tells the web application which entries are available to display.

```bash
python3 generate_manifest.py
```
*This command uses the default output location for the parser (`parsed_journal_entries/daily_entries`). If you changed it, you will need to specify it with the `--entries_dir` flag.*

### Step 6: View Your Journal

You're all set! Now you can view your journal.

1.  Open the entire project folder in Visual Studio Code.
2.  Click the **"Go Live"** button in the bottom-right status bar of VS Code.
3.  Your default web browser will open, and you can now browse your digital journal