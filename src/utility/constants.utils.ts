export const ROLES = {
    "SUPER_ADMIN":"Super Admin"
}

export const PERMISSION_GROUP = {
    "ADMINISTRATION":"Administration",
    "SETTINGS":"Settings"
}

export const TEMP = "Temp"

export function getFormattedDate() {
    const now = new Date();
    
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(2, '0').slice(0, 2); // Get first 2 digits

    return `${month}-${day}-${year}_${hours}-${minutes}-${seconds}-${milliseconds}`;
}

export const permissionList = ["Delete", "Download", "View", "Edit","Create"];

export const ENTITY_FIELD_LIST = {
    "CLAIMANT":"claimant",
    "SERVICE_PROVIDER":"service_provider"
}

export const SOCKET_MESSAGE = {
   "ACCOUNT_DEACTIVATED":"Account Deactivated",
   "CLOSE_PDF_VIEWER_LOADER" : "Close Loader",
   "LOG_OUT":"Log Out"
}


export const SHOW_TASK_STATUS = {
  "Creation":["Unassigned","Todo"],
  "Unassigned": ["Unassigned","Todo"],
  "Todo": ["Todo","Inprogress", "Unassigned"],
  "Inprogress": ["Inprogress","Inreview","Todo"],
  "Inreview": ["Todo","Inprogress","Inreview","Completed"],
  "Completed": ["Completed"]
};

export const LOSS_TYPES= [
    {
      key: "New mail",
      value: "New mail"
    },
    {
      key: "Incident detail",
      value: "Incident detail"
    },
    {
      key: "PIP",
      value: "No-fault"
    },
    {
      key: "LT",
      value: "Loss Transfer"
    },
    {
      key: "SUM",
      value: "Subrogation"
    },
    {
      key: "CMP",
      value: "CC - Comp and Collision"
    },
    {
      key: "Legal",
      value: "No fault Legal"
    },
    {
      key: "BI",
      value: "Bodily Injury"
    },
    {
      key: "PD",
      value: "Property Damage or Physical Damage"
    },
    {
      key: "File Archive",
      value: "File Archive"
    }
]

export const Status = {
  UNASSIGNED: "Unassigned",
  TODO: "Todo",
  IN_PROGRESS: "Inprogress",
  IN_REVIEW: "Inreview",
  COMPLETED: "Completed",
};

export const TempType = {
  TEMP: "Temp"
}



export const formatDate = (date: any,user) => {
  if (!date) return "-";
  return new Date(date)
    .toLocaleString("en-US", {
      timeZone: user?.time_zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    .replace(",", "")
    .replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$1-$2-$3");
};


export const formatDueDate = (date: any,user) => {
  if (!date) return "-";
  return new Date(date)
    .toLocaleString("en-US", {
      timeZone: user?.time_zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour12: false,
    })
    .replace(",", "")
    .replace(/(\d{2})\/(\d{2})\/(\d{4})/, "$1-$2-$3");
};


export const toUTCDateString = (date: any): string => {
  if (!(date instanceof Date)) {
    try {
      date = new Date(date);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
    } catch (err) {
      console.error("Invalid date passed to toUTCDateString:", date);
      return null;
    }
  }

  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ` +
    `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`
  );
};

export const toUTCDueDateString = (date: any): string => {
  if (!(date instanceof Date)) {
    try {
      date = new Date(date);
      if (isNaN(date.getTime())) throw new Error("Invalid date");
    } catch (err) {
      console.error("Invalid date passed to toUTCDateString:", date);
      return null;
    }
  }

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

