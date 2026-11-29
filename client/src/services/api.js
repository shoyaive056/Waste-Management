// Real backend API — no mock mode.
// All calls go to the Express backend at VITE_API_URL (default: http://localhost:5000/api).
// If the backend is unreachable, errors propagate to the UI rather than falling back to fake data.
import { httpApi } from './httpApi';
export const api = httpApi;

// Status labels kept here so pages don't need to import from a mock file.
export const STATUSES = ['Pending', 'Approved', 'Assigned', 'In Progress', 'Resolved', 'Rejected'];
