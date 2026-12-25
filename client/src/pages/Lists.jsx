import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import ComplaintsTable from '../components/ComplaintsTable';

export const CitizenComplaints = () => (
  <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#26352D] pb-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">My Complaints</h1>
        <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
          Track resolution milestones and review active or past waste reports.
        </p>
      </div>

      <Link to="/citizen/submit" className="btn-primary self-start sm:self-auto text-xs">
        <FilePlus2 className="h-4 w-4" />
        Report Waste
      </Link>
    </div>

    <ComplaintsTable title="Submitted Complaints" base="/citizen/complaints" />
  </div>
);

export const AdminComplaints = () => (
  <div className="space-y-6">
    <div className="border-b border-[#26352D] pb-5">
      <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Complaints</h1>
      <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
        Review, triage, prioritize, and dispatch waste collection complaints across all zones.
      </p>
    </div>

    <ComplaintsTable title="All Complaints" base="/admin/complaints" exportable />
  </div>
);

export const TeamTasks = () => (
  <div className="space-y-6">
    <div className="border-b border-[#26352D] pb-5">
      <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Assigned Tasks</h1>
      <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
        Active waste collection work orders currently assigned to your team.
      </p>
    </div>

    <ComplaintsTable
      title="Open Work Orders"
      base="/team/tasks"
      fixed={{ statusIn: ['Assigned', 'In Progress'] }}
    />
  </div>
);

export const TeamHistory = () => (
  <div className="space-y-6">
    <div className="border-b border-[#26352D] pb-5">
      <h1 className="text-2xl font-semibold tracking-tight text-[#F3F7F4]">Completed History</h1>
      <p className="mt-1 text-xs sm:text-sm text-[#9CAFA4]">
        Archive of resolved and verified collection tasks completed by your crew.
      </p>
    </div>

    <ComplaintsTable
      title="Resolved Tasks"
      base="/team/tasks"
      fixed={{ statusIn: ['Resolved'] }}
    />
  </div>
);
