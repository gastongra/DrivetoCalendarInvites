// Configuration variables are defined in config.gs
// Update settings there without modifying the core logic

function processInvitations() {
  Logger.log("=== Starting processInvitations ===");

  const parentFolderIterator = DriveApp.getFoldersByName(FOLDER_NAME);
  if (!parentFolderIterator.hasNext()) {
    Logger.log("Folder not found: " + FOLDER_NAME);
    return;
  }

  const parentFolder = parentFolderIterator.next();

  const processedFolderIterator = parentFolder.getFoldersByName(PROCESSED_FOLDER_NAME);
  if (!processedFolderIterator.hasNext()) {
    Logger.log("Processed folder not found: " + PROCESSED_FOLDER_NAME);
    return;
  }

  const processedFolder = processedFolderIterator.next();
  const files = parentFolder.getFiles();
  const calendar = CalendarApp.getCalendarById(CALENDAR_ID);

  if (!calendar) {
    Logger.log("Calendar not found for ID: " + CALENDAR_ID);
    return;
  }

  Logger.log("Using calendar: " + calendar.getName());

  while (files.hasNext()) {
    const file = files.next();
    const fileName = file.getName();

    Logger.log("Processing file: " + fileName);

    const parsed = extractDateFromFileName(fileName);
    if (!parsed) {
      // File name doesn't match convention - create all-day event for tomorrow
      Logger.log("File name doesn't match convention - creating all-day event for tomorrow: " + fileName);
      
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const title = CUSTOM_TITLE && CUSTOM_TITLE.trim() !== "" ? CUSTOM_TITLE : fileName;
      
      const event = calendar.createAllDayEvent(
        title,
        tomorrow,
        {
          description:
            "Auto-created from Drive upload (filename didn't match convention).\n\nFile link:\n" + file.getUrl()
        }
      );
      
      event.setColor(EVENT_COLOR);
      event.addPopupReminder(1440); // 1 day before
      
      processedFolder.addFile(file);
      parentFolder.removeFile(file);
      
      Logger.log("Event created for tomorrow and file moved to processed.");
      continue;
    }

    let title = "Invitation: " + fileName;

    if (parsed.extractedTitle) {
      title = parsed.extractedTitle;
    } else if (CUSTOM_TITLE && CUSTOM_TITLE.trim() !== "") {
      title = CUSTOM_TITLE;
    }

    let event;

    if (parsed.isAllDay) {
      Logger.log("Creating ALL-DAY event for: " + parsed.date);

      event = calendar.createAllDayEvent(
        title,
        parsed.date,
        {
          description:
            "Auto-created from Drive upload.\n\nFile link:\n" + file.getUrl()
        }
      );

    } else {
      const endDate = new Date(parsed.date.getTime() + 60 * 60 * 1000);

      Logger.log("Creating TIMED event from " + parsed.date + " to " + endDate);

      event = calendar.createEvent(
        title,
        parsed.date,
        endDate,
        {
          description:
            "Auto-created from Drive upload.\n\nFile link:\n" + file.getUrl()
        }
      );
    }

    event.setColor(EVENT_COLOR);
    event.addPopupReminder(1440); // 1 day before

    processedFolder.addFile(file);
    parentFolder.removeFile(file);

    Logger.log("Event created and file moved to processed.");
  }

  Logger.log("=== Finished processInvitations ===");
}

function extractDateFromFileName(fileName) {
  if (!fileName) {
    Logger.log("Invalid filename passed to parser: " + fileName);
    return null;
  }

  // Format: Screenshot_YYYYMMDD - title.ext
  let match = fileName.match(/^Screenshot_(\d{8})\s*-\s*(.+)\./);

  if (match) {
    const datePart = match[1];
    const customTitle = match[2].trim();

    const year = parseInt(datePart.substring(0, 4), 10);
    const month = parseInt(datePart.substring(4, 6), 10) - 1;
    const day = parseInt(datePart.substring(6, 8), 10);

    return {
      isAllDay: true,
      date: new Date(year, month, day),
      extractedTitle: customTitle
    };
  }

  // Format: Screenshot_YYYYMMDD_HHMM.ext
  match = fileName.match(/^Screenshot_(\d{8})_(\d{4})\./);

  if (match) {
    const datePart = match[1];
    const timePart = match[2];

    const year = parseInt(datePart.substring(0, 4), 10);
    const month = parseInt(datePart.substring(4, 6), 10) - 1;
    const day = parseInt(datePart.substring(6, 8), 10);

    const hours = parseInt(timePart.substring(0, 2), 10);
    const minutes = parseInt(timePart.substring(2, 4), 10);

    if (timePart === "0000") {
      return {
        isAllDay: true,
        date: new Date(year, month, day)
      };
    }

    return {
      isAllDay: false,
      date: new Date(year, month, day, hours, minutes)
    };
  }

  return null;
}