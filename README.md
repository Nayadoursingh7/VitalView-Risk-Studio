# VitalView Risk Studio

A browser-based screening analytics studio for cardiovascular risk, record lookup, and prevention planning.

## Features

- Load the bundled `data/cardio_train.csv` dataset or upload another CSV.
- Save the active dataset into the browser database with IndexedDB.
- Filter by age, gender, blood pressure, BMI, glucose, cholesterol, smoking, alcohol, activity, and risk.
- Search records by patient ID or numeric ID.
- Generate risk maps for age, gender, blood pressure, BMI, glucose, cholesterol, and risk levels.
- Export the current filtered data to CSV or PDF.

## Usage

1. Run `python serve.py` from the parent `community Health dashboard` folder, then open `http://localhost:8000/`.
2. The studio automatically loads `data/cardio_train.csv` and syncs it to the browser database.
3. Upload another compatible CSV with the "Upload CSV" button when needed.
4. Use "Reload CSV" to re-read the bundled dataset from disk.
5. Use filters and record lookup to explore screening priorities.

## Database

The dashboard stores normalized patient records in IndexedDB under `VitalViewRiskStudioDB`. If the CSV cannot be loaded later, the app falls back to the last saved browser database records before using sample data.

## Data Format

The dataset should include columns such as:

- id
- age
- gender
- height
- weight
- ap_hi
- ap_lo
- cholesterol
- gluc
- smoke
- alco
- active
- cardio

If no CSV is available, sample data will load automatically.
