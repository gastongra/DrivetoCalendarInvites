# Drive to Calendar Invites

This Google Apps Script processes files uploaded to a specific Google Drive folder and creates calendar events automatically in a chosen Google Calendar.

## What it does

- Scans a Drive folder named `Calendar_Invitations`
- Reads each file name to determine a date and optional title
- Creates a calendar event in the configured calendar
- Moves the processed file into a `processed` subfolder
- Sets a reminder for 1 day before the event

## Requirements

- Google Drive
- Google Calendar
- Google Apps Script bound to a Google account with access to both services

## Configuration

Open `config.gs` and update the constants there:

- `FOLDER_NAME` - parent Drive folder to scan (`Calendar_Invitations` by default)
- `PROCESSED_FOLDER_NAME` - subfolder where processed files are moved (`processed` by default)
- `CALENDAR_ID` - target calendar ID where events are created
- `CUSTOM_TITLE` - optional fixed event title if no title is extracted from the file name
- `EVENT_COLOR` - event color selected from `CalendarApp.EventColor`

## File naming conventions

The script recognizes two filename formats:

1. All-day event with title
   - `Screenshot_YYYYMMDD - Your event title.ext`
   - Example: `Screenshot_20260704 - Client meeting.png`
   - Creates an all-day event on `YYYY-MM-DD` with title `Your event title`

2. Timed event or all-day event using `0000`
   - `Screenshot_YYYYMMDD_HHMM.ext`
   - Example: `Screenshot_20260704_1430.jpg`
   - Creates a timed event starting at `14:30` for one hour
   - If time is `0000`, it creates an all-day event on that date

Files that do not match these patterns are still processed.
When a filename doesn't match the recognized patterns, the script creates an all-day event for tomorrow using `CUSTOM_TITLE` if configured, or the filename as the event title.

## How it works

- `processInvitations()` is the main entry point.
- It finds the `Calendar_Invitations` folder and its `processed` subfolder.
- It iterates over files in the parent folder.
- For each valid file, it creates an event and attaches the file URL in the event description.
- After creating the event, it moves the file into `processed`.

## Deployment

1. Open the script in Google Apps Script.
2. Set the `CALENDAR_ID` to your calendar.
3. Authorize the script to access Drive and Calendar.
4. Run `processInvitations()` manually or schedule it with a time-driven trigger.

## Notes

- The event duration for timed events is fixed at 1 hour.
- The event description includes a direct link to the uploaded file.
- Processed files are removed from the parent folder and moved into the `processed` folder.

## Troubleshooting

- If the folder is not found, verify the `FOLDER_NAME` constant and the folder exists in Drive.
- If the calendar is not found, verify the `CALENDAR_ID` value.
- If no events are created, check file names against the accepted patterns.
