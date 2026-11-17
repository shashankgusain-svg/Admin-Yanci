import { format, isValid, parseISO } from "date-fns";
import { getUser } from "@/services/api/cookies";
import { toast } from "react-toastify";

/** List / chart dates: `Aug 28, 2026` (strips time / ISO zeros). */
export const formatListDate = (value) => {
  if (value == null || value === "") return "—";

  let date;
  if (typeof value === "number") {
    date = new Date(value);
  } else if (typeof value === "string" && /^\d+$/.test(value)) {
    date = new Date(Number(value));
  } else if (typeof value === "string") {
    date = parseISO(value);
    if (!isValid(date)) date = new Date(value);
  } else {
    date = new Date(value);
  }

  if (!isValid(date)) return String(value);
  return format(date, "MMM d, yyyy");
};

export const verifyEmail = (email, message = true) => {
  if (email.trim() == "" && !email) {
    toast.error(`Email should not be empty`, {
      toastId: "empty-email-verification-error",
    });
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isValidEmail = emailRegex.test(email);
  if (!isValidEmail) {
    toast.error(`"${email}" is an invalid email address`, {
      toastId: "email-verification-error",
    });
    return false;
  }
  return isValidEmail;
};

export const verifyPassword = (password, message = true) => {
  if (!password || password.trim() === "") {
    if (message) {
      toast.error("Password should not be empty", {
        toastId: "empty-password-verification-error",
      });
    }
    return false;
  }

  const passwordRegex =
    /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;
  const isValidPassword = passwordRegex.test(password);

  if (!isValidPassword) {
    toast.error(
      "Password must be at least 8 characters long and contain at least one letter and one number",
      { toastId: "password-verification-error" }
    );
  }

  return isValidPassword;
};

export const isRequired = (val, field = "", message = true) => {
  if (typeof val === "string" && val.trim() !== "") {
    return true;
  }
  if (typeof val !== "string" && val) {
    return true;
  }
  if (message) {
    toast.error(`"${field}" should not be empty`, {
      toastId: "empty-field-verification-error",
    });
  }
  return false;
};


export const isLoggedIn = () => {
  const user = getUser();
  if (user) {
    return true;
  } else {
    return false;
  }
};

export const getBirthYear = (birthdate) => {
  const curDate = new Date();
  const birthDate = new Date(birthdate);

  let age = curDate.getFullYear() - birthDate.getFullYear();

  if (
    curDate.getMonth() < birthDate.getMonth() ||
    (curDate.getMonth() === birthDate.getMonth() &&
      curDate.getMonth() < birthDate.getMonth())
  ) {
    age--;
  }

  return age > 0 ? age : "--";
};

export const canView = (permissionName) => {
  const user = getUser();

  if (!user) return false;
  if (user.isSuperAdmin || user.roleType === "SUPER") return true;

  const permission = user.adminPermission?.find(
    (perm) => perm.permissionName === permissionName
  );
  return permission?.view ?? false;
};

export const canEdit = (permissionName) => {
  const user = getUser();

  if (!user) return false;
  if (user.isSuperAdmin || user.roleType === "SUPER") return true;

  const permission = user.adminPermission?.find(
    (perm) => perm.permissionName === permissionName
  );
  return permission?.edit ?? false;
};

export const formatMetricValue = (value, isDollar) => {
  const num = Number(value);
  if (Number.isNaN(num)) return value ?? 0;
  if (isDollar) {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return num.toLocaleString();
};

export const downloadCSV = (columns, data) => {
  const fileName = window.prompt("Enter file name for the CSV", "export.csv");

  if (!fileName) {
    return;
  }

  const exportableColumns = columns.filter((col) => col.csvExport !== false);

  const headers = exportableColumns.map((col) => col.header).join(",");

  const csvData = data.map((row) =>
    exportableColumns
      .map((col) => {
        const cellData =
          typeof col.csvExport === "function"
            ? col.csvExport(row)
            : row[col.key];

        return typeof cellData === "string"
          ? `"${cellData.replace(/"/g, '""')}"`
          : cellData;
      })
      .join(",")
  );

  const csvString = [headers, ...csvData].join("\n");

  const blob = new Blob([csvString], { type: "text/csv" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export async function downloadFile(url, filename) {
  try {
    const fileName = window.prompt("Enter file name for the CSD Form", "csdForm.pdf");

    if (!fileName) {
      return;
    }

    const response = await fetch(url);
    const blob = await response.blob();

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Failed to download the file", error);
  }
}
