// ============================================
// CONFIGURATION FILE
// Update these values to customize the script
// ============================================

// Google Drive folder where calendar invitation files are uploaded
const FOLDER_NAME = "Calendar_Invitations";

// Subfolder within FOLDER_NAME where processed files are moved
const PROCESSED_FOLDER_NAME = "processed";

// Target Google Calendar ID (find this in Google Calendar settings)
const CALENDAR_ID = "ku2udplftarmo5v0nmsohe6orc@group.calendar.google.com";

// Optional custom event title (leave empty to use filename or extracted title)
const CUSTOM_TITLE = ""; 

// Event color - choose from: PALE_BLUE, PALE_GREEN, PALE_RED, PALE_YELLOW,
// BLUE, GREEN, RED, YELLOW, ORANGE, CYAN, GRAY, GRAPHITE, MAUVE, or BLUEBERRY
const EVENT_COLOR = CalendarApp.EventColor.MAUVE;
