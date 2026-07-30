# Gairidhara Parking Web App Version 2

Simple offline web and Electron app for parking records, daily income/expenditure, and billing.

## Open Web Version

Double-click:

```text
index.html
```

## Open Desktop App

Double-click:

```text
Start Gairidhara Parking.bat
```

Or run:

```text
npm start
```

## Includes

- Smart dashboard with latest bills and quick billing status changes
- Company month records
- Monthly parking list
- Combined daily parking entries and daily expenditure tab
- Billing records with view bill and duplicate bill actions
- Edit and print individual bills
- Print two bill copies on one A4 page
- Default PAN, due note, and generated-by fields for bills
- Vehicle prices
- Search
- Local browser storage
- Backup data as JSON
- Restore data from JSON

The desktop app uses Electron and stores data in the app's local profile.
The web version still works by opening `index.html`.

## Backup Folder

Use this folder for backup files:

```text
D:\Gairidhara Parking Web App\data
```

## GitHub Upload

Do not upload `node_modules`, backup folders, or generated ZIP files. Use the included `.gitignore`, then upload the project files to a GitHub repository.

If Git is installed:

```text
git init
git add .
git commit -m "Add Gairidhara Parking Web App Version 2"
```
