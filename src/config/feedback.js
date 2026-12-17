// Stage 20c: the "Give feedback" button for the student testing round.
//
// Paste your Google Form's share link between the quotes, e.g.
//   export const FEEDBACK_URL = "https://forms.gle/AbCdEf123";
// While it's empty, the button stays hidden everywhere. Only https links are used.
export const FEEDBACK_URL = "https://forms.gle/JtMMwnLWvxmvEHEb6";

export const feedbackUrl = () => (/^https:\/\/\S+$/.test(FEEDBACK_URL.trim()) ? FEEDBACK_URL.trim() : "");
