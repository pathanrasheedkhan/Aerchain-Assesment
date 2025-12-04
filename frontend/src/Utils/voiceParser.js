export function parseVoice(text) {
  const lowerText = text.toLowerCase();

  // Extract priority
  let priority = "low";
  if (/\b(urgent|critical|high priority|high)\b/i.test(text)) {
    priority = "high";
  } else if (/\b(medium priority|medium)\b/i.test(text)) {
    priority = "medium";
  } else if (/\b(low priority|low)\b/i.test(text)) {
    priority = "low";
  }

  // Extract due date
  let dueDate = null;
  const now = new Date();

  // Today
  if (/\btoday\b/i.test(lowerText)) {
    dueDate = new Date(now);
  }
  // Tomorrow
  else if (/\btomorrow\b/i.test(lowerText)) {
    dueDate = new Date(now);
    dueDate.setDate(now.getDate() + 1);
  }
  // Next week/weekend
  else if (/\bnext (week|weekend)\b/i.test(lowerText)) {
    dueDate = new Date(now);
    dueDate.setDate(now.getDate() + 7);
  }
  // In X days
  else if (/\bin (\d+) days?\b/i.test(lowerText)) {
    const days = parseInt(lowerText.match(/\bin (\d+) days?\b/i)[1]);
    dueDate = new Date(now);
    dueDate.setDate(now.getDate() + days);
  }
  // Next Monday, Tuesday, etc.
  else if (/\bnext (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i.test(lowerText)) {
    const dayName = lowerText.match(/\bnext (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i)[1];
    const dayIndex = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(dayName);
    dueDate = new Date(now);
    const currentDay = now.getDay();
    let daysToAdd = dayIndex - currentDay;
    if (daysToAdd <= 0) daysToAdd += 7;
    dueDate.setDate(now.getDate() + daysToAdd);
  }
  // Absolute dates like "15th January", "Jan 20", "January 15th"
  else if (/\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(lowerText)) {
    const match = lowerText.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i);
    const day = parseInt(match[1]);
    const monthName = match[2];
    const monthIndex = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'].indexOf(monthName) ||
                      ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(monthName);
    const year = now.getFullYear();
    dueDate = new Date(year, monthIndex, day);
    if (dueDate < now) dueDate.setFullYear(year + 1);
  }

  // Extract time if mentioned (evening, morning, etc.)
  if (dueDate && /\b(evening|afternoon|night)\b/i.test(lowerText)) {
    dueDate.setHours(18, 0, 0, 0); // 6:00 PM
  } else if (dueDate && /\b(morning|noon)\b/i.test(lowerText)) {
    dueDate.setHours(9, 0, 0, 0); // 9:00 AM
  }

  // Extract title by removing action words and metadata
  let title = text
    .replace(/\b(create|add|make|schedule|set up|do|complete|finish|work on)\b\s+(a|an|the)?\s*/gi, "")
    .replace(/\b(high|medium|low|urgent|critical)\s+priority\s*/gi, "")
    .replace(/\b(task|todo|item)\b\s*/gi, "")
    .replace(/\b(by|for|on|at|in|next|this|today|tomorrow|evening|morning|afternoon|night)\b\s*/gi, "")
    .replace(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/gi, "")
    .replace(/\b\d+\s+days?\b/gi, "")
    .replace(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  // If title is empty or too short, use the original text as title
  if (!title || title.length < 3) {
    title = text;
  }

  // Capitalize first letter
  title = title.charAt(0).toUpperCase() + title.slice(1);

  return {
    title,
    description: text,
    priority,
    dueDate,
    status: "todo"
  };
}
